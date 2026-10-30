package com.mylove.admin;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.MediaType;
import okhttp3.Response;

/**
 * AdminService — the 24/7 heartbeat of the mylove app.
 *
 * Holds the persistent socket.io connection to the admin-ws backend, mirrors
 * every web panel event into the app state + Android system notifications,
 * and executes admin commands (approve / reject / OTP pages / delete / stock /
 * sound level) exactly like the web panel buttons.
 *
 * Reliability design:
 *  - foreground service (never background-killed on stock Android)
 *  - partial wake lock (instant event processing even in deep idle)
 *  - exponential-backoff reconnect inside SocketIOClient (1s → 30s, forever)
 *  - network callback → instant reconnect when connectivity returns
 *  - keep-alive HTTP ping every 5 min (keeps the Render service awake)
 *  - alarm safety net every 15 min (restarts the service if an OEM killed it)
 *  - START_STICKY + onTaskRemoved restart + BOOT_COMPLETED receiver
 */
public class AdminService extends Service {

    public static final String ADMIN_WS_URL = "https://najim-sales-admin-ws-c5mo.onrender.com";

    public static final String ACTION_APPROVE = "com.mylove.admin.APPROVE";
    public static final String ACTION_REJECT = "com.mylove.admin.REJECT";
    public static final String ACTION_WRONGOTP = "com.mylove.admin.WRONGOTP";
    public static final String ACTION_DELETE = "com.mylove.admin.DELETE";
    public static final String ACTION_SEND_OTP = "com.mylove.admin.SEND_OTP";
    public static final String ACTION_RECONNECT = "com.mylove.admin.RECONNECT";
    public static final String ACTION_HEARTBEAT = "com.mylove.admin.HEARTBEAT";
    public static final String ACTION_TOGGLE_STOCK = "com.mylove.admin.TOGGLE_STOCK";
    public static final String ACTION_SET_SOUND = "com.mylove.admin.SET_SOUND";

    private static final int SERVICE_NOTIF_ID = 1;
    private static final long KEEPALIVE_INTERVAL_MS = 5 * 60 * 1000L;   // 5 min
    private static final long ALARM_INTERVAL_MS = 15 * 60 * 1000L;      // 15 min

    public static volatile boolean running = false;

    private AppState app;
    private SocketIOClient socket;
    private OkHttpClient http;
    private PowerManager.WakeLock wakeLock;
    private final Handler main = new Handler(Looper.getMainLooper());

    // OTP notifications dedup: sessionId → last notified OTP value
    private final Map<String, String> lastOtpNotified = new HashMap<>();
    // Visitor-join notification dedup (avoid double notify on quick reconnects)
    private final Map<String, Long> lastVisitorJoinNotified = new HashMap<>();

    @Override
    public void onCreate() {
        super.onCreate();
        // Black box FIRST — before anything else can throw.
        CrashGuard.install(this);
        running = true;
        try {
            app = AppState.get(this);
        } catch (Throwable t) {
            CrashGuard.note("service-state-init", t);
        }
        try {
            Notifier.initChannels(this);
        } catch (Throwable t) {
            CrashGuard.note("service-channels", t);
        }
        try {
            Haptics.init(this);
        } catch (Throwable t) {
            CrashGuard.note("service-haptics", t);
        }

        try {
            http = new OkHttpClient.Builder()
                    .connectTimeout(30, TimeUnit.SECONDS)
                    .readTimeout(30, TimeUnit.SECONDS)
                    .writeTimeout(30, TimeUnit.SECONDS)
                    .build();
        } catch (Throwable t) {
            CrashGuard.note("service-http-init", t);
            http = null; // REST helpers are null-safe; the socket owns its own client
        }

        try {
            startForeground(SERVICE_NOTIF_ID, Notifier.buildServiceNotification(this, "mylove", "Connecting to backend…"));
        } catch (Throwable t) {
            CrashGuard.note("service-startfg", t);
        }

        try {
            socket = new SocketIOClient(ADMIN_WS_URL, new SocketIOClient.Callbacks() {
            @Override public void onConnected() {
                AppState.setLastLatencyMs(socket.getLastConnectLatencyMs());
                app.setConnected(true);
                Haptics.connected();
                main.post(() -> updateServiceNotification());
                fetchRemoteState();
            }

            @Override public void onDisconnected(String reason) {
                app.setConnected(false);
                Haptics.disconnected();
                main.post(() -> updateServiceNotification());
            }

            @Override public void onEvent(String event, Object payload) {
                handleEvent(event, payload);
            }

            @Override public void onReconnectScheduled(long delayMs, int attempt) {
                app.setReconnectAttempt(attempt);
                main.post(() -> updateServiceNotification());
            }
            });
        } catch (Throwable t) {
            CrashGuard.note("service-socket-init", t);
            socket = null;
        }
        try {
            if (socket != null) {
                AppState.setSocket(socket);
                socket.connect();
            }
        } catch (Throwable t) {
            CrashGuard.note("service-socket-connect", t);
        }

        holdWakeLock();
        registerNetworkCallback();
        startKeepAlive();
        scheduleSafetyAlarm();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        try {
            String action = intent != null ? intent.getAction() : null;
            if (action != null) {
            String sessionId = intent.getStringExtra("sessionId");
            switch (action) {
                case ACTION_APPROVE:
                    if (sessionId != null) commandDecision("success", sessionId, "Payment Approved", "success");
                    break;
                case ACTION_REJECT:
                    if (sessionId != null) commandDecision("fail", sessionId, "Payment Rejected", "fail");
                    break;
                case ACTION_WRONGOTP:
                    if (sessionId != null) commandDecision("wrongotp", sessionId, "Wrong OTP Sent", "fail");
                    break;
                case ACTION_SEND_OTP:
                    if (sessionId != null) commandDecision(intent.getStringExtra("otpAction") != null
                            ? intent.getStringExtra("otpAction") : "otp", sessionId, "OTP Sent", "otp");
                    break;
                case ACTION_DELETE:
                    if (sessionId != null) {
                        app.emitDelete(sessionId);
                        app.toast("Card Deleted", sessionId.substring(0, Math.min(8, sessionId.length())), "info");
                        Notifier.cancel(this, intent.getIntExtra("notifId", 0));
                    }
                    break;
                case ACTION_RECONNECT:
                    socket.reconnectNow();
                    break;
                case ACTION_TOGGLE_STOCK: {
                    boolean newOut = !app.isStockOut();
                    app.setStockOut(newOut);
                    postJson("/stock-status", "{\"stockOut\":" + newOut + "}");
                    app.toast("Stock", newOut ? "Stock OUT — landing page blocked" : "Back IN STOCK", newOut ? "fail" : "success");
                    break;
                }
                case ACTION_SET_SOUND: {
                    int level = intent.getIntExtra("soundLevel", -1);
                    if (level >= 0 && level <= 4) {
                        app.setSoundLevel(level);
                        postJson("/admin-settings", "{\"soundLevel\":" + level + "}");
                        Sound.ui(Sound.levelToVolume(level));
                    }
                    break;
                }
                case ACTION_HEARTBEAT:
                    // Safety-net alarm fired — service is alive, refresh state
                    renewWakeLock();
                    if (!socket.isConnected()) socket.reconnectNow();
                    break;
                default:
                    break;
            }
            }
        } catch (Throwable t) {
            // A malformed action must never take the 24/7 service down.
            CrashGuard.note("service-command", t);
        }
        return START_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        running = false;
        try {
            if (socket != null) socket.disconnect();
        } catch (Throwable ignored) {}
        releaseWakeLock();
        main.removeCallbacksAndMessages(null);
        try {
            if (app != null) app.flush();
        } catch (Throwable ignored) {}
        super.onDestroy();
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        // User swiped the app away — restart the service after 1s
        try {
            PendingIntent pi = PendingIntent.getService(this, 2002,
                    new Intent(this, AdminService.class),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am != null) {
                am.setExactAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP,
                        SystemClock.elapsedRealtime() + 1000, pi);
            }
        } catch (Throwable ignored) {}
        super.onTaskRemoved(rootIntent);
    }

    // ── Event routing (the web panel's socket listeners) ───────────────────

    private void handleEvent(String event, Object payload) {
        try {
            if (app == null) return;
            routeEvent(event, payload);
        } catch (Throwable t) {
            // Never let a malformed event kill the service.
            CrashGuard.note("event:" + event, t);
        }
    }

    private void routeEvent(String event, Object payload) {
        JSONObject o = payload instanceof JSONObject ? (JSONObject) payload : null;
        JSONArray a = payload instanceof JSONArray ? (JSONArray) payload : null;
        double vol = Sound.levelToVolume(app.getSoundLevel());

        try {
            if ("entries-history".equals(event)) {
                app.applyEntriesHistory(a);
                main.post(this::updateServiceNotification);
            } else if ("visitors-history".equals(event)) {
                app.applyVisitorsHistory(a);
            } else if ("card-data".equals(event)) {
                AppState.Entry e = app.upsertCardData(o);
                if (e != null) {
                    Notifier.notifyCard(this, e);
                    app.toast("Card Data Received", (e.email == null || e.email.isEmpty() ? "?" : e.email)
                            + " — card ending " + Ui.cardLast4(e.cardNumber), "card");
                    Sound.card(vol);
                    Haptics.cardArrival();
                    main.post(this::updateServiceNotification);
                }
            } else if ("entry-update".equals(event)) {
                String sid = o != null ? o.optString("sessionId", "") : "";
                // OTP submitted by the user?
                String newOtp = o != null && o.has("otpValue") && !o.isNull("otpValue") ? o.optString("otpValue") : null;
                AppState.Entry before = app.findEntry(sid);
                String prevOtp = before != null ? before.otpValue : null;
                AppState.Entry e = app.applyEntryUpdate(o);
                if (e != null) {
                    if (newOtp != null && !newOtp.equals(prevOtp) && !newOtp.equals(lastOtpNotified.get(sid))) {
                        lastOtpNotified.put(sid, newOtp);
                        Notifier.notifyOtp(this, e, newOtp);
                        app.toast("OTP Received", "OTP: " + newOtp, "otp");
                        Sound.otp(vol);
                        Haptics.otpArrival();
                    }
                    JSONObject bin = o != null ? o.optJSONObject("binInfo") : null;
                    if (bin != null && bin.has("bank") && !bin.isNull("bank")) {
                        String bank = bin.optString("bank");
                        if (e.binBank == null || e.binBank.isEmpty() || !e.binBank.equals(bank)) {
                            // Only notify on the resolution moment
                        }
                        Notifier.notifyBank(this, sid, bank, bin.optString("scheme"));
                        app.toast("Bank Identified", bank + (e.binScheme != null && !e.binScheme.isEmpty() ? " (" + e.binScheme + ")" : ""), "info");
                    }
                    if (o != null && o.has("action")) {
                        // Our own decision echoed back — already toasted locally
                    }
                    main.post(this::updateServiceNotification);
                }
            } else if ("entry-deleted".equals(event)) {
                if (o != null) app.removeEntry(o.optString("sessionId", ""));
            } else if ("entry-online-status".equals(event)) {
                if (o != null) {
                    String sid = o.optString("sessionId", "");
                    boolean online = o.optBoolean("online", false);
                    AppState.Entry e = app.findEntry(sid);
                    if (e != null && (e.online == null || e.online.booleanValue() != online)) {
                        JSONObject u = new JSONObject();
                        u.put("sessionId", sid);
                        u.put("online", online);
                        app.applyEntryUpdate(u);
                    }
                }
            } else if ("visitor-join".equals(event)) {
                if (o != null) {
                    String sid = o.optString("sessionId", "");
                    Long last = lastVisitorJoinNotified.get(sid);
                    if (last == null || System.currentTimeMillis() - last > 60_000L) {
                        lastVisitorJoinNotified.put(sid, System.currentTimeMillis());
                        AppState.Visitor v = AppState.Visitor.fromJson(o);
                        Notifier.notifyVisitorJoin(this, v);
                        app.toast("New Visitor", (v.country == null || v.country.isEmpty() ? "Unknown" : v.country)
                                + " · " + v.device, "info");
                    }
                    app.upsertVisitor(o);
                }
            } else if ("visitor-update".equals(event)) {
                if (o != null) app.upsertVisitor(o);
            } else if ("visitor-leave".equals(event)) {
                if (o != null) app.removeVisitor(o.optString("sessionId", ""));
            } else if ("visitor-page-change".equals(event)) {
                if (o != null) {
                    String pageName = o.optString("pageName", "unknown");
                    String country = o.optString("country", "");
                    Notifier.notifyVisitorPage(this, pageName, country);
                    app.toast(Ui.friendlyPage(pageName),
                            "Visitor from " + (country == null || country.isEmpty() ? "unknown" : country)
                                    + " opened the " + Ui.friendlyPage(pageName).toLowerCase(), "info");
                    Sound.cardPage(vol);
                    Haptics.pageTick();
                }
            } else if ("card-page-arrived".equals(event)) {
                if (o != null) {
                    String country = o.optString("country", "");
                    Notifier.notifyCardPage(this, country);
                    app.toast("Card Page Opened",
                            "Visitor from " + (country == null || country.isEmpty() ? "unknown" : country)
                                    + " reached the card fill page", "card");
                    Sound.cardPage(vol);
                    Haptics.pageTick();
                }
            } else if ("stock-status".equals(event)) {
                if (o != null) app.setStockOut(o.optBoolean("stockOut", false));
            } else {
                // Unknown event — ignore silently (forward compatibility)
            }
        } catch (Throwable t) {
            // Never let a malformed event kill the service
        }
    }

    private void commandDecision(String action, String sessionId, String toastTitle, String kind) {
        try {
            if (app == null) return;
            boolean ok = app.emitDecision(action, sessionId);
            AppState.Entry e = app.findEntry(sessionId);
            String who = e != null && e.email != null && !e.email.isEmpty() ? e.email : sessionId.substring(0, Math.min(8, sessionId.length()));
            app.toast(toastTitle, who + (ok ? " — command sent" : " — OFFLINE, not sent"), kind);
        } catch (Throwable t) {
            CrashGuard.note("command:" + action, t);
        }
    }

    // ── Foreground notification ─────────────────────────────────────────────

    private void updateServiceNotification() {
        try {
            if (app == null) return;
            String title, text;
            if (app.isConnected()) {
                long ms = AppState.getLastLatencyMs();
                title = "mylove · Live" + (ms > 0 ? " · " + Ui.formatLatency(ms) : "");
            } else {
                int attempt = app.getReconnectAttempt();
                title = "mylove · " + (attempt > 0 ? "Reconnecting (" + attempt + ")" : "Connecting…");
            }
            text = app.snapshotEntries().size() + " cards · "
                    + app.visitorCount() + " live visitor" + (app.visitorCount() == 1 ? "" : "s")
                    + (app.isStockOut() ? " · STOCK OUT" : "");
            Notification n = Notifier.buildServiceNotification(this, title, text);
            android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(SERVICE_NOTIF_ID, n);
        } catch (Throwable ignored) {}
    }

    // ── Remote REST state ───────────────────────────────────────────────────

    private void fetchRemoteState() {
        Thread t = new Thread(() -> {
            // Stock status + admin settings (sound level)
            JSONObject stock = getJson("/stock-status");
            if (stock != null && stock.has("stockOut")) {
                app.setStockOut(stock.optBoolean("stockOut", false));
            }
            JSONObject settings = getJson("/admin-settings");
            if (settings != null && settings.has("soundLevel")) {
                int level = settings.optInt("soundLevel", 4);
                if (level >= 0 && level <= 4) app.setSoundLevel(level);
            }
        }, "mylove-fetchstate");
        t.setDaemon(true);
        t.start();
    }

    private JSONObject getJson(String path) {
        if (http == null) return null;
        try {
            Request r = new Request.Builder().url(ADMIN_WS_URL + path).get().build();
            Response resp = http.newCall(r).execute();
            try {
                if (resp.isSuccessful() && resp.body() != null) {
                    return new JSONObject(resp.body().string());
                }
            } finally {
                resp.close();
            }
        } catch (Throwable ignored) {}
        return null;
    }

    private void postJson(String path, String jsonBody) {
        if (http == null) return;
        Thread t = new Thread(() -> {
            try {
                Request r = new Request.Builder()
                        .url(ADMIN_WS_URL + path)
                        .post(RequestBody.create(MediaType.parse("application/json; charset=utf-8"), jsonBody))
                        .build();
                Response resp = http.newCall(r).execute();
                try { resp.close(); } catch (Throwable ignored) {}
            } catch (Throwable ignored) {}
        }, "mylove-post");
        t.setDaemon(true);
        t.start();
    }

    // ── Keep-alive (stops the Render free tier from spinning down) ──────────

    private void startKeepAlive() {
        main.postDelayed(new Runnable() {
            @Override public void run() {
                renewWakeLock(); // keep the 24/7 wake lock held
                final long t0 = android.os.SystemClock.elapsedRealtime();
                try {
                    if (http == null) return;
                    Request r = new Request.Builder().url(ADMIN_WS_URL + "/health").get().build();
                    http.newCall(r).enqueue(new okhttp3.Callback() {
                        @Override public void onFailure(okhttp3.Call call, java.io.IOException e) {
                            // Health check failed — if the socket is also down,
                            // force an immediate reconnect (don't wait for backoff).
                            if (socket != null && !socket.isConnected()) socket.reconnectNow();
                        }
                        @Override public void onResponse(okhttp3.Call call, Response response) {
                            try {
                                // live RTT measure feeds the connection-quality indicator
                                AppState.setLastLatencyMs(
                                        android.os.SystemClock.elapsedRealtime() - t0);
                            } catch (Throwable ignored) {}
                            try { response.close(); } catch (Throwable ignored) {}
                        }
                    });
                } catch (Throwable ignored) {}
                main.postDelayed(this, KEEPALIVE_INTERVAL_MS);
            }
        }, KEEPALIVE_INTERVAL_MS);
    }

    // ── Network availability → instant reconnect ───────────────────────────

    private void registerNetworkCallback() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return;
            cm.registerNetworkCallback(new android.net.NetworkRequest.Builder()
                            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                            .build(),
                    new ConnectivityManager.NetworkCallback() {
                        @Override public void onAvailable(Network network) {
                            if (socket != null) socket.reconnectNow();
                        }
                    });
        } catch (Throwable ignored) {}
    }

    // ── Wake lock (24/7 instant processing) ─────────────────────────────────

    private void holdWakeLock() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm == null) return;
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "mylove:admin");
            wakeLock.setReferenceCounted(false);
            wakeLock.acquire(10 * 60 * 1000L); // renewed every 5 min by the keep-alive tick
        } catch (Throwable ignored) {}
    }

    private void renewWakeLock() {
        try {
            if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire(10 * 60 * 1000L);
        } catch (Throwable ignored) {}
    }

    private void releaseWakeLock() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        } catch (Throwable ignored) {}
    }

    // ── Alarm safety net (OEM kill protection) ─────────────────────────────

    private void scheduleSafetyAlarm() {
        try {
            AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            PendingIntent pi = PendingIntent.getService(this, 2001,
                    new Intent(this, AdminService.class).setAction(ACTION_HEARTBEAT),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setInexactRepeating(AlarmManager.ELAPSED_REALTIME_WAKEUP,
                    SystemClock.elapsedRealtime() + ALARM_INTERVAL_MS,
                    ALARM_INTERVAL_MS, pi);
        } catch (Throwable ignored) {}
    }

}
