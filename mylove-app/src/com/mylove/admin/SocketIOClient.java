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
 * Resilience features:
 *   - infinite reconnect with exponential backoff (1s → 30s) + jitter
 *   - watchdog: force-drop dead connections (no traffic > pingInterval + pingTimeout + 5s)
 *   - WS-protocol-level keep-alive pings every 20s (detects dead NATs / half-open sockets)
 *   - 60s connect timeout (survives Render cold starts)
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

    private OkHttpClient client;
    private WebSocket ws;
    private WebSocketListener listener;

    private final AtomicBoolean deliberateClose = new AtomicBoolean(false);
    private volatile boolean nsConnected = false;     // socket.io namespace connected
    private volatile int attempts = 0;
    private volatile long lastActivity = 0L;
    private volatile long pingIntervalMs = 25000L;
    private volatile long pingTimeoutMs = 120000L;

    private final ScheduledExecutorService scheduler;
    private volatile boolean schedulerShutdown = false;

    private static final long CONNECT_TIMEOUT_MS = 60_000L;

    public SocketIOClient(String httpsUrl, Callbacks callbacks) {
        this.httpsUrl = httpsUrl.endsWith("/") ? httpsUrl.substring(0, httpsUrl.length() - 1) : httpsUrl;
        this.callbacks = callbacks;
        this.scheduler = Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "mylove-socket-sched");
            t.setDaemon(true);
            return t;
        });
    }

    /** Build the OkHttp client lazily (thread-safe). */
    private synchronized OkHttpClient client() {
        if (client == null) {
            client = new OkHttpClient.Builder()
                    .connectTimeout(CONNECT_TIMEOUT_MS, TimeUnit.MILLISECONDS)
                    .readTimeout(0, TimeUnit.MILLISECONDS)   // no read timeout — watchdog handles dead sockets
                    .writeTimeout(30, TimeUnit.SECONDS)
                    .pingInterval(20, TimeUnit.SECONDS)      // WS-protocol keepalive (NAT + dead-peer detection)
                    .retryOnConnectionFailure(true)
                    .build();
        }
        return client;
    }

    // ── Public API ─────────────────────────────────────────────────────────

    public synchronized boolean isConnected() {
        return nsConnected;
    }

    public synchronized int getAttempts() {
        return attempts;
    }

    /** Start connecting (idempotent). */
    public void connect() {
        synchronized (this) {
            if (ws != null) return; // already connecting/connected
            deliberateClose.set(false);
        }
        openSocket();
    }

    /** Permanently close (no reconnect). */
    public void disconnect() {
        WebSocket w;
        synchronized (this) {
            deliberateClose.set(true);
            nsConnected = false;
            w = ws;
            ws = null;
        }
        if (w != null) {
            try { w.close(1000, "bye"); } catch (Throwable ignored) {}
        }
        schedulerShutdown = true;
        try { scheduler.shutdownNow(); } catch (Throwable ignored) {}
    }

    /** Force an immediate reconnect attempt (e.g. network came back). */
    public void reconnectNow() {
        WebSocket w;
        synchronized (this) {
            if (ws != null && nsConnected) return; // healthy — nothing to do
            deliberateClose.set(false);
            w = ws;
            ws = null;
        }
        if (w != null) { try { w.cancel(); } catch (Throwable ignored) {} }
        try { scheduler.execute(() -> {}); } catch (Throwable ignored) {}
        attempts = 0;
        openSocket();
    }

    /** Emit an event with a JSON object payload. Returns false if not connected. */
    public boolean emit(String event, JSONObject payload) {
        String text;
        synchronized (this) {
            if (ws == null || !nsConnected) return false;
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
        try {
            ws.send(text);
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    /** Emit an event with a string payload (e.g. register-checkout). */
    public boolean emitString(String event, String payload) {
        String text;
        synchronized (this) {
            if (ws == null || !nsConnected) return false;
            try {
                JSONArray arr = new JSONArray();
                arr.put(event);
                arr.put(payload);
                text = "42" + arr.toString();
            } catch (Throwable t) {
                return false;
            }
        }
        try {
            ws.send(text);
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    // ── Internals ──────────────────────────────────────────────────────────

    private void openSocket() {
        debug("openSocket()");
        try {
            Request req = new Request.Builder()
                    .url(wsUrl())
                    .header("Accept-Language", "en-US,en;q=0.9")
                    .build();
            listener = new WsListener();
            ws = client().newWebSocket(req, listener); // enqueue — connects async
            debug("newWebSocket enqueued");
        } catch (Throwable t) {
            debug("openSocket FAILED: " + t);
            scheduleReconnect("open-failed: " + t.getMessage());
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

    private class WsListener extends WebSocketListener {
        @Override public void onOpen(WebSocket webSocket, Response response) {
            debug("onOpen " + (response == null ? "?" : response.code()));
            lastActivity = System.currentTimeMillis();
            // Engine.IO handshake happens next: server sends 0{...}
        }

        @Override public void onMessage(WebSocket webSocket, String text) {
            lastActivity = System.currentTimeMillis();
            handlePacket(text);
        }

        @Override public void onMessage(WebSocket webSocket, okio.ByteString bytes) {
            lastActivity = System.currentTimeMillis(); // binary — not expected, but counts as activity
        }

        @Override public void onFailure(WebSocket webSocket, Throwable t, Response response) {
            debug("onFailure: " + t);
            handleDead(webSocket, "failure: " + (t == null ? "?" : t.getMessage()));
        }

        @Override public void onClosed(WebSocket webSocket, int code, String reason) {
            handleDead(webSocket, "closed: " + code + " " + reason);
        }

        private void handleDead(WebSocket dead, String reason) {
            debug("handleDead: " + reason);
            boolean wasNs;
            synchronized (SocketIOClient.this) {
                if (ws == dead || ws == null) ws = null;
                wasNs = nsConnected;
                nsConnected = false;
            }
            if (wasNs) callbacks.onDisconnected(reason);
            if (!deliberateClose.get()) scheduleReconnect(reason);
        }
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
                sendRaw("40"); // CONNECT namespace "/"
                startWatchdog();
            } else if (type == '2') {
                sendRaw("3"); // pong
            } else if (type == '3') {
                // client pong ack (rare from server in EIO4)
            } else if (type == '4') {
                char sub = msg.length() > 1 ? msg.charAt(1) : ' ';
                if (sub == '0') { // connect ack for namespace
                    boolean fire;
                    synchronized (this) {
                        nsConnected = true;
                        attempts = 0;
                        fire = true;
                    }
                    if (fire) callbacks.onConnected();
                } else if (sub == '1') { // server disconnect
                    synchronized (this) { nsConnected = false; }
                    callbacks.onDisconnected("server-disconnect");
                    if (!deliberateClose.get()) {
                        closeWs();
                        scheduleReconnect("server-disconnect");
                    }
                } else if (sub == '2') { // event: 42["name",payload]
                    JSONArray arr = new JSONArray(msg.substring(2));
                    String event = arr.optString(0, "");
                    Object payload = arr.length() > 1 ? arr.opt(1) : null;
                    if (!event.isEmpty()) callbacks.onEvent(event, payload);
                } else if (sub == '4') { // connect_error
                    synchronized (this) { nsConnected = false; }
                    if (!deliberateClose.get()) {
                        closeWs();
                        scheduleReconnect("connect_error: " + msg.substring(2));
                    }
                }
            }
            // else: ignore unknown packets (noop '1', upgrade '6', etc.)
        } catch (Throwable t) {
            // Malformed packet — never crash the connection loop
        }
    }

    private void closeWs() {
        WebSocket w;
        synchronized (this) { w = ws; ws = null; }
        if (w != null) { try { w.cancel(); } catch (Throwable ignored) {} }
    }

    private void sendRaw(String s) {
        WebSocket w;
        synchronized (this) { w = ws; }
        if (w != null) {
            try { w.send(s); } catch (Throwable ignored) {}
        }
    }

    private void scheduleReconnect(String reason) {
        if (deliberateClose.get()) return;
        int attempt;
        long delay;
        synchronized (this) {
            attempt = ++attempts;
            long base = Math.min(1000L * (1L << Math.min(attempt - 1, 5)), 30_000L);
            delay = base + random.nextInt(800);
            if (ws != null) ws = null; // ensure openSocket() runs
        }
        try { callbacks.onReconnectScheduled(delay, attempt); } catch (Throwable ignored) {}
        if (schedulerShutdown) return;
        try {
            scheduler.schedule(() -> {
                if (!deliberateClose.get() && !schedulerShutdown) openSocket();
            }, delay, TimeUnit.MILLISECONDS);
        } catch (Throwable ignored) {}
    }

    private void startWatchdog() {
        if (schedulerShutdown) return;
        try {
            scheduler.execute(this::runWatchdogOnce);
        } catch (Throwable ignored) {}
    }

    private void runWatchdogOnce() {
        try {
            boolean connected;
            synchronized (this) { connected = nsConnected && ws != null; }
            if (connected) {
                long silent = System.currentTimeMillis() - lastActivity;
                if (silent > pingIntervalMs + pingTimeoutMs + 5000L) {
                    // Dead connection — server stopped pinging (Render spin-down etc.)
                    closeWs();
                    synchronized (this) { nsConnected = false; }
                    callbacks.onDisconnected("watchdog: silent " + silent + "ms");
                    if (!deliberateClose.get()) scheduleReconnect("watchdog");
                    return;
                }
            } else if (ws == null && !deliberateClose.get()) {
                // Reconnect got lost somehow — kick a fresh attempt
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
}
