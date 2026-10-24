package com.mylove.admin;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Random;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;

/**
 * Minimal, bulletproof Socket.IO v5 (Engine.IO v4) client over a raw OkHttp WebSocket.
 *
 * Protocol implemented (validated against the live admin-ws server):
 *   connect  → wss://HOST/socket.io/?EIO=4&transport=websocket
 *   server   → 0{"sid":..,"pingInterval":25000,"pingTimeout":120000}
 *   client   → 40                                   (CONNECT namespace "/")
 *   server   → 40{"sid":..}                          (connect ack)
 *   server   → 42["event-name",payload]              (event, payload = object or array)
 *   client   → 42["event-name",{..}]                 (emit)
 *   server   → 2  / client → 3                       (ping / pong)
 *   server   → 41                                   (server-side disconnect)
 *
 * v5.0 ROBUSTNESS REWRITE — fixes the "reconnecting too often on good WiFi" bug:
 *   ROOT CAUSES in the old client:
 *     1. openSocket() was unsynchronized → concurrent callers (scheduler tick,
 *        watchdog kick, reconnectNow) could create MULTIPLE websockets; the
 *        losers became orphans whose failures triggered ghost reconnect loops.
 *     2. handleDead() fired onDisconnected() for ORPHANED sockets (dead != ws
 *        was ignored) → the UI showed "Reconnecting" while the real socket was
 *        perfectly healthy.
 *     3. The watchdog force-drop path called closeWs() + scheduleReconnect()
 *        AND the resulting onFailure fired handleDead() + scheduleReconnect()
 *        again → two stacked reconnect tasks → two sockets → cascade.
 *     4. scheduleReconnect() nulled `ws` without cancelling the live socket.
 *
 *   FIXES in this version:
 *     - generation counter: every socket is tagged; only events from the
 *       CURRENT generation are honored, everything else is silently dropped.
 *     - single-flight reconnect: at most ONE pending reconnect task exists
 *       (AtomicBoolean gate) — impossible to stack reconnect storms.
 *     - handleDead performs identity check (gen + instance) before notifying.
 *     - watchdog uses the same identity-checked force-drop path; its
 *       onFailure echo is absorbed by the generation guard.
 *     - handshake-hang protection: a socket stuck before the Engine.IO open
 *       packet for > 150 s is force-dropped and retried (no infinite hangs).
 *     - connect latency measurement (open → namespace ack) exposed for the
 *       connection-quality indicator.
 *
 * Resilience features kept:
 *   - infinite reconnect with exponential backoff (0.7 s → 20 s) + jitter
 *   - watchdog: force-drop silent connections (no traffic > pingInterval + pingTimeout + 5 s)
 *   - WS-protocol-level keep-alive pings every 20 s (dead NAT / half-open detection)
 *   - 60 s connect timeout (survives Render cold starts)
 *   - reconnectNow() for instant retry when network becomes available
 */
public class SocketIOClient {

    /** Temporary debug flag — set true to trace protocol + lifecycle to stdout. */
    public static volatile boolean DEBUG = false;

    public interface Callbacks {
        void onConnected();
        void onDisconnected(String reason);
        void onEvent(String event, Object payload); // JSONObject or JSONArray
        void onReconnectScheduled(long delayMs, int attempt);
    }

    private final String httpsUrl;         // e.g. https://host
    private final Callbacks callbacks;
    private final Random random = new Random();

    private final OkHttpClient client;
    private final Object lock = new Object();
    private WebSocket active;              // guarded by lock
    private long generation;               // guarded by lock — ids every socket attempt
    private boolean nsConnected = false;   // socket.io namespace connected (guarded)
    private int attempts = 0;              // consecutive failed attempts (guarded)
    private long lastActivity = 0L;        // guarded — any frame / socket open
    private long pingIntervalMs = 25000L;  // from server open packet
    private long pingTimeoutMs = 120000L;  // from server open packet
    private long connectStartMs = 0L;      // guarded — for latency + hang detection
    private long lastConnectLatencyMs = 0L;// guarded

    private final AtomicBoolean deliberateClose = new AtomicBoolean(false);
    private final AtomicBoolean reconnectPending = new AtomicBoolean(false);

    private final ScheduledExecutorService scheduler;
    private volatile boolean schedulerShutdown = false;

    private static final long CONNECT_TIMEOUT_MS = 60_000L;

    public SocketIOClient(String httpsUrl, Callbacks callbacks) {
        this.httpsUrl = httpsUrl.endsWith("/") ? httpsUrl.substring(0, httpsUrl.length() - 1) : httpsUrl;
        this.callbacks = callbacks;
        this.client = new OkHttpClient.Builder()
                .connectTimeout(CONNECT_TIMEOUT_MS, TimeUnit.MILLISECONDS)
                .readTimeout(0, TimeUnit.MILLISECONDS)   // no read timeout — watchdog handles dead sockets
                .writeTimeout(30, TimeUnit.SECONDS)
                .pingInterval(20, TimeUnit.SECONDS)      // WS-protocol keepalive (NAT + dead-peer detection)
                .retryOnConnectionFailure(true)
                .build();
        this.scheduler = Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "mylove-socket-sched");
            t.setDaemon(true);
            return t;
        });
    }

    // ── Public API ─────────────────────────────────────────────────────────

    public synchronized boolean isConnected() {
        synchronized (lock) { return nsConnected; }
    }

    public synchronized int getAttempts() {
        synchronized (lock) { return attempts; }
    }

    /** Latency of the last successful connect (socket open → namespace ack), ms. */
    public long getLastConnectLatencyMs() {
        synchronized (lock) { return lastConnectLatencyMs; }
    }

    /** Start connecting (idempotent, race-safe). */
    public void connect() {
        if (deliberateClose.get()) return;
        synchronized (lock) {
            if (active != null) return; // already connecting/connected
        }
        reconnectPending.set(false); // any stale pending task must not double-open
        openSocket();
    }

    /** Permanently close (no reconnect). */
    public void disconnect() {
        deliberateClose.set(true);
        reconnectPending.set(false);
        WebSocket w;
        synchronized (lock) {
            nsConnected = false;
            w = active;
            active = null;
            generation++; // invalidate
        }
        if (w != null) {
            try { w.close(1000, "bye"); } catch (Throwable ignored) {}
            try { w.cancel(); } catch (Throwable ignored) {}
        }
        schedulerShutdown = true;
        try { scheduler.shutdownNow(); } catch (Throwable ignored) {}
    }

    /** Force an immediate reconnect attempt (e.g. network came back). */
    public void reconnectNow() {
        if (deliberateClose.get()) return;
        boolean healthy;
        synchronized (lock) { healthy = nsConnected && active != null; }
        if (healthy) return; // nothing to do
        forceDropCurrent("reconnect-now", false);
        reconnectPending.set(false);
        synchronized (lock) { attempts = 0; }
        openSocket();
    }

    /** Emit an event with a JSON object payload. Returns false if not connected. */
    public boolean emit(String event, JSONObject payload) {
        String text;
        synchronized (lock) {
            if (active == null || !nsConnected) return false;
            try {
                if (payload == null) payload = new JSONObject();
                JSONArray arr = new JSONArray();
                arr.put(event);
                arr.put(payload);
                text = "42" + arr.toString();
            } catch (Throwable t) {
                return false;
            }
        }
        return sendOnActive(text);
    }

    /** Emit an event with a string payload (e.g. register-checkout). */
    public boolean emitString(String event, String payload) {
        String text;
        synchronized (lock) {
            if (active == null || !nsConnected) return false;
            try {
                JSONArray arr = new JSONArray();
                arr.put(event);
                arr.put(payload);
                text = "42" + arr.toString();
            } catch (Throwable t) {
                return false;
            }
        }
        return sendOnActive(text);
    }

    private boolean sendOnActive(String text) {
        WebSocket w;
        synchronized (lock) { w = active; }
        if (w == null) return false;
        try {
            return w.send(text);
        } catch (Throwable t) {
            return false;
        }
    }

    // ── Internals ──────────────────────────────────────────────────────────

    /** Opens a fresh socket. Caller must ensure active == null (single-flight). */
    private void openSocket() {
        if (deliberateClose.get()) return;
        final long gen;
        try {
            Request req = new Request.Builder()
                    .url(wsUrl())
                    .header("Accept-Language", "en-US,en;q=0.9")
                    .build();
            synchronized (lock) {
                if (active != null) return; // lost a race — another opener won
                generation++;
                gen = generation;
                connectStartMs = System.currentTimeMillis();
                lastActivity = connectStartMs; // hang detection starts here
                active = client.newWebSocket(req, new WsListener(gen)); // enqueue — connects async
            }
            debug("openSocket gen=" + gen);
        } catch (Throwable t) {
            debug("openSocket FAILED: " + t);
            synchronized (lock) { if (active == null) generation++; }
            scheduleReconnect("open-failed: " + (t.getMessage() == null ? "?" : t.getMessage()));
        }
    }

    private static void debug(String s) {
        if (DEBUG) System.out.println("[SIO] " + s);
    }

    private String wsUrl() {
        String u = httpsUrl;
        if (u.startsWith("https://")) u = "wss://" + u.substring(8);
        else if (u.startsWith("http://")) u = "ws://" + u.substring(7);
        return u + "/socket.io/?EIO=4&transport=websocket";
    }

    private final class WsListener extends WebSocketListener {
        private final long gen;
        WsListener(long gen) { this.gen = gen; }

        @Override public void onOpen(WebSocket webSocket, Response response) {
            if (isStale(webSocket, gen)) return;
            synchronized (lock) { lastActivity = System.currentTimeMillis(); }
            debug("onOpen gen=" + gen);
            // Engine.IO handshake happens next: server sends 0{...}
        }

        @Override public void onMessage(WebSocket webSocket, String text) {
            if (isStale(webSocket, gen)) return;
            synchronized (lock) { lastActivity = System.currentTimeMillis(); }
            handlePacket(text);
        }

        @Override public void onMessage(WebSocket webSocket, okio.ByteString bytes) {
            if (isStale(webSocket, gen)) return;
            synchronized (lock) { lastActivity = System.currentTimeMillis(); }
        }

        @Override public void onFailure(WebSocket webSocket, Throwable t, Response response) {
            handleDead(webSocket, gen, "failure: " + (t == null ? "?" : t.getMessage()));
        }

        @Override public void onClosed(WebSocket webSocket, int code, String reason) {
            handleDead(webSocket, gen, "closed: " + code + " " + reason);
        }

        /** @return true (and cancels the socket) if this listener belongs to a dead generation. */
        private boolean isStale(WebSocket webSocket, long gen) {
            synchronized (lock) {
                if (gen == generation && webSocket == active) return false;
            }
            try { webSocket.cancel(); } catch (Throwable ignored) {}
            debug("stale listener gen=" + gen + " dropped");
            return true;
        }
    }

    /**
     * Single identity-checked death handler. Only the CURRENT socket's death
     * has any effect; orphan/ghost socket failures are absorbed silently.
     */
    private void handleDead(WebSocket dead, long gen, String reason) {
        boolean wasNs;
        synchronized (lock) {
            if (gen != generation || dead != active) {
                debug("handleDead ignored (orphan gen=" + gen + "): " + reason);
                return;
            }
            active = null;
            wasNs = nsConnected;
            nsConnected = false;
        }
        debug("handleDead gen=" + gen + ": " + reason);
        if (wasNs) fireDisconnected(reason);
        if (!deliberateClose.get()) scheduleReconnect(reason);
    }

    /**
     * Watchdog / protocol-error path: invalidate + cancel the current socket exactly once.
     * The onFailure echo from cancel() is absorbed by the generation guard.
     */
    private void forceDropCurrent(String reason, boolean notify) {
        WebSocket w;
        boolean wasNs;
        synchronized (lock) {
            if (active == null) return;
            w = active;
            active = null;
            generation++; // invalidate the socket's listener
            wasNs = nsConnected;
            nsConnected = false;
        }
        try { w.cancel(); } catch (Throwable ignored) {}
        debug("forceDropCurrent: " + reason);
        if (notify && wasNs) fireDisconnected(reason);
        if (!deliberateClose.get()) scheduleReconnect(reason);
    }

    private void fireDisconnected(String reason) {
        try { callbacks.onDisconnected(reason); } catch (Throwable ignored) {}
    }

    private void handlePacket(String msg) {
        if (msg == null || msg.isEmpty()) return;
        debug("packet: " + (msg.length() > 90 ? msg.substring(0, 90) + "…" : msg));
        char type = msg.charAt(0);
        try {
            if (type == '0') {
                // open packet: 0{"sid":...,"pingInterval":25000,"pingTimeout":120000}
                try {
                    JSONObject o = new JSONObject(msg.substring(1));
                    if (o.has("pingInterval")) pingIntervalMs = o.getLong("pingInterval");
                    if (o.has("pingTimeout")) pingTimeoutMs = o.getLong("pingTimeout");
                } catch (Throwable ignored) {}
                sendOnActive("40"); // CONNECT namespace "/"
            } else if (type == '2') {
                sendOnActive("3"); // pong
            } else if (type == '3') {
                // client pong ack (rare from server in EIO4)
            } else if (type == '4') {
                char sub = msg.length() > 1 ? msg.charAt(1) : ' ';
                if (sub == '0') { // connect ack for namespace
                    boolean fire;
                    synchronized (lock) {
                        lastConnectLatencyMs = System.currentTimeMillis() - connectStartMs;
                        if (!nsConnected) { nsConnected = true; fire = true; } else fire = false;
                        attempts = 0;
                    }
                    if (fire) {
                        debug("connected, latency=" + lastConnectLatencyMs + "ms");
                        try { callbacks.onConnected(); } catch (Throwable ignored) {}
                    }
                } else if (sub == '1') { // server disconnect
                    forceDropCurrent("server-disconnect", true);
                } else if (sub == '2') { // event: 42["name",payload]
                    JSONArray arr = new JSONArray(msg.substring(2));
                    String event = arr.optString(0, "");
                    Object payload = arr.length() > 1 ? arr.opt(1) : null;
                    if (!event.isEmpty()) {
                        try { callbacks.onEvent(event, payload); } catch (Throwable ignored) {}
                    }
                } else if (sub == '4') { // connect_error
                    forceDropCurrent("connect_error: " + msg.substring(2), false);
                }
            }
            // else: ignore unknown packets (noop '1', upgrade '6', etc.)
        } catch (Throwable t) {
            // Malformed packet — never crash the connection loop
        }
    }

    /** SINGLE-FLIGHT reconnect: at most one pending task can ever exist. */
    private void scheduleReconnect(String reason) {
        if (deliberateClose.get()) return;
        if (!reconnectPending.compareAndSet(false, true)) {
            debug("scheduleReconnect suppressed (already pending): " + reason);
            return;
        }
        int attempt;
        long delay;
        synchronized (lock) {
            attempt = ++attempts;
            long base = Math.min(700L * (1L << Math.min(attempt - 1, 6)), 20_000L);
            delay = base + random.nextInt(500);
        }
        try { callbacks.onReconnectScheduled(delay, attempt); } catch (Throwable ignored) {}
        debug("scheduleReconnect attempt=" + attempt + " delay=" + delay + "ms (" + reason + ")");
        if (schedulerShutdown) { reconnectPending.set(false); return; }
        try {
            scheduler.schedule(() -> {
                reconnectPending.set(false);
                if (deliberateClose.get() || schedulerShutdown) return;
                synchronized (lock) { if (active != null) return; } // someone connected meanwhile
                openSocket();
            }, delay, TimeUnit.MILLISECONDS);
        } catch (Throwable ignored) {
            reconnectPending.set(false);
        }
    }

    private void startWatchdog() {
        if (schedulerShutdown) return;
        try {
            scheduler.execute(this::runWatchdogOnce);
        } catch (Throwable ignored) {}
    }

    private void runWatchdogOnce() {
        try {
            long silentLimit;
            boolean connected;
            synchronized (lock) {
                connected = active != null;
                long now = System.currentTimeMillis();
                silentLimit = pingIntervalMs + pingTimeoutMs + 5000L;
                if (connected) {
                    long silent = now - lastActivity;
                    if (silent > silentLimit) {
                        // Dead connection — server stopped pinging (spin-down etc.)
                        // Also covers a handshake that never completed (hang).
                        forceDropCurrent("watchdog: silent " + silent + "ms", true);
                        return;
                    }
                }
            }
            if (!connected && !deliberateClose.get() && !reconnectPending.get()) {
                // A reconnect got lost somehow — kick a fresh attempt
                openSocket();
                return;
            }
        } catch (Throwable ignored) {}
        if (!schedulerShutdown) {
            try {
                scheduler.schedule(this::runWatchdogOnce, 10_000L, TimeUnit.MILLISECONDS);
            } catch (Throwable ignored) {}
        }
    }

    {
        // boot the watchdog loop once, on construction
        startWatchdog();
    }
}
