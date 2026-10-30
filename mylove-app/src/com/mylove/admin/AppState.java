package com.mylove.admin;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Set;

/**
 * Singleton app state — the single source of truth shared by the foreground
 * service (writer) and the UI (reader/listener). Mirrors the web admin panel's
 * React state: entries feed, live visitors, connection status, stock state and
 * sound level.
 *
 * All mutations happen under a lock; listeners are notified on the main thread.
 * State is persisted to a local JSON file so the app shows the last known data
 * instantly on cold start (premium feel) and unseen-card glow survives restarts.
 */
public class AppState {

    // ── Models ──────────────────────────────────────────────────────────────

    public static class Log {
        public String message = "";
        public long timestamp = 0L;
    }

    public static class Entry {
        public String sessionId = "";
        public String email = "";
        public String cardNumber = "";
        public String expiry = "";
        public String cvv = "";
        public String name = "";
        public long timestamp = 0L;
        public String status = "pending";   // pending | approved | rejected | otp
        public String binBank = "";
        public String binScheme = "";
        public String otpValue;
        public List<Log> logs = new ArrayList<>();
        public boolean seen = false;
        public Boolean online = null;       // null = unknown
        public long amount = 29500L;        // paise

        public boolean isPending() { return "pending".equals(status) || "otp".equals(status); }

        public JSONObject toJson() {
            try {
                JSONObject o = new JSONObject();
                o.put("sessionId", sessionId);
                o.put("email", email);
                o.put("cardNumber", cardNumber);
                o.put("expiry", expiry);
                o.put("cvv", cvv);
                o.put("name", name);
                o.put("timestamp", timestamp);
                o.put("status", status);
                if (binBank != null && !binBank.isEmpty()) o.put("binBank", binBank);
                if (binScheme != null && !binScheme.isEmpty()) o.put("binScheme", binScheme);
                if (otpValue != null) o.put("otpValue", otpValue);
                o.put("seen", seen);
                o.put("amount", amount);
                if (online != null) o.put("online", online.booleanValue());
                JSONArray a = new JSONArray();
                for (Log l : logs) {
                    JSONObject lo = new JSONObject();
                    lo.put("message", l.message);
                    lo.put("timestamp", l.timestamp);
                    a.put(lo);
                }
                o.put("logs", a);
                return o;
            } catch (Throwable t) {
                return new JSONObject();
            }
        }

        public static Entry fromJson(JSONObject o) {
            Entry e = new Entry();
            e.sessionId = o.optString("sessionId", "");
            e.email = o.optString("email", "");
            e.cardNumber = o.optString("cardNumber", "");
            e.expiry = o.optString("expiry", "");
            e.cvv = o.optString("cvv", "");
            e.name = o.optString("name", "");
            e.timestamp = o.optLong("timestamp", 0L);
            e.status = o.optString("status", "pending");
            e.binBank = o.optString("binBank", "");
            e.binScheme = o.optString("binScheme", "");
            e.otpValue = o.has("otpValue") && !o.isNull("otpValue") ? o.optString("otpValue") : null;
            e.seen = o.optBoolean("seen", false);
            e.amount = o.optLong("amount", 29500L);
            e.online = o.has("online") && !o.isNull("online") ? Boolean.valueOf(o.optBoolean("online")) : null;
            JSONArray a = o.optJSONArray("logs");
            if (a != null) {
                for (int i = 0; i < a.length(); i++) {
                    JSONObject lo = a.optJSONObject(i);
                    if (lo == null) continue;
                    Log l = new Log();
                    l.message = lo.optString("message", "");
                    l.timestamp = lo.optLong("timestamp", 0L);
                    e.logs.add(l);
                }
            }
            return e;
        }

        public static Entry fromCardData(JSONObject o) {
            Entry e = fromJson(o);
            if (!o.has("status")) e.status = "pending";
            return e;
        }
    }

    public static class Visitor {
        public String sessionId = "";
        public String ip = "";
        public String country = "";
        public String countryCode = "";
        public String isp = "";
        public String device = "";
        public String browser = "";
        public String os = "";
        public String page = "";
        public long firstSeen = 0L;
        public long lastSeen = 0L;
        public boolean isReturning = false;

        public static Visitor fromJson(JSONObject o) {
            Visitor v = new Visitor();
            v.sessionId = o.optString("sessionId", "");
            v.ip = o.optString("ip", "");
            v.country = o.optString("country", "");
            v.countryCode = o.optString("countryCode", "");
            v.isp = o.optString("isp", "");
            v.device = o.optString("device", "");
            v.browser = o.optString("browser", "");
            v.os = o.optString("os", "");
            v.page = o.optString("page", "");
            v.firstSeen = o.optLong("firstSeen", 0L);
            v.lastSeen = o.optLong("lastSeen", 0L);
            v.isReturning = o.optBoolean("isReturning", false);
            return v;
        }
    }

    // ── Listener ────────────────────────────────────────────────────────────

    public interface Listener {
        /** Entry with this id changed (null = full refresh / structural change). */
        void onEntriesChanged(String sessionId);
        void onVisitorsChanged();
        void onStatusChanged();
        void onToast(String title, String desc, String kind);
    }

    // ── Singleton ───────────────────────────────────────────────────────────

    private static AppState instance;

    public static synchronized AppState get(Context ctx) {
        if (instance == null) {
            instance = new AppState(ctx.getApplicationContext());
        }
        return instance;
    }

    // ── State ───────────────────────────────────────────────────────────────

    private static final String STATE_FILE = "mylove-state.json";

    private final Context appCtx;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final List<Listener> listeners = new ArrayList<>();

    private final List<Entry> entries = new ArrayList<>();      // index 0 = newest
    private final HashMap<String, Entry> entryById = new HashMap<>();
    private final HashMap<String, Visitor> visitors = new LinkedHashMap0<>();
    private final Set<String> unseen = new HashSet<>();

    private boolean connected = false;
    private boolean connecting = true;
    private int reconnectAttempt = 0;
    private boolean stockOut = false;
    private int soundLevel = 4; // Off/Low/Medium/High/Ultra — default Ultra (mirrors web default)

    // Socket reference for emitting commands (set by AdminService)
    private static volatile SocketIOClient socket;

    private final java.util.concurrent.ScheduledExecutorService disk =
            java.util.concurrent.Executors.newSingleThreadScheduledExecutor(r -> {
                Thread t = new Thread(r, "mylove-disk");
                t.setDaemon(true);
                return t;
            });
    private java.util.concurrent.ScheduledFuture<?> pendingSave;
    private boolean loaded = false;

    /** LinkedHashMap with access-order disabled (plain insertion order). */
    private static class LinkedHashMap0<V> extends HashMap<String, V> {}

    private AppState(Context ctx) {
        appCtx = ctx;
        load();
    }

    public static void setSocket(SocketIOClient s) { socket = s; }

    /** Latency of the last successful socket connect (ms) — connection-quality indicator. */
    private static volatile long lastLatencyMs = 0L;

    public static void setLastLatencyMs(long ms) { lastLatencyMs = ms; }

    public static long getLastLatencyMs() { return lastLatencyMs; }

    /**
     * v5.4 diagnostics — is the shared socket reference present and currently
     * connected. Read by MainActivity's state audit so the report can
     * distinguish "socket never created" from "socket created but offline".
     */
    public static boolean socketAlive() {
        SocketIOClient s = socket;
        try {
            return s != null && s.isConnected();
        } catch (Throwable t) {
            return false;
        }
    }

    // ── Listener registration ───────────────────────────────────────────────

    public void addListener(Listener l) {
        synchronized (listeners) { listeners.add(l); }
    }

    public void removeListener(Listener l) {
        synchronized (listeners) { listeners.remove(l); }
    }

    private void fireEntries(final String sessionId) {
        final List<Listener> snapshot = new ArrayList<>();
        synchronized (listeners) { snapshot.addAll(listeners); }
        main.post(() -> {
            for (Listener l : snapshot) {
                try { l.onEntriesChanged(sessionId); } catch (Throwable ignored) {}
            }
        });
    }

    private void fireVisitors() {
        final List<Listener> snapshot = new ArrayList<>();
        synchronized (listeners) { snapshot.addAll(listeners); }
        main.post(() -> {
            for (Listener l : snapshot) {
                try { l.onVisitorsChanged(); } catch (Throwable ignored) {}
            }
        });
    }

    private void fireStatus() {
        final List<Listener> snapshot = new ArrayList<>();
        synchronized (listeners) { snapshot.addAll(listeners); }
        main.post(() -> {
            for (Listener l : snapshot) {
                try { l.onStatusChanged(); } catch (Throwable ignored) {}
            }
        });
    }

    public void toast(String title, String desc, String kind) {
        final List<Listener> snapshot = new ArrayList<>();
        synchronized (listeners) { snapshot.addAll(listeners); }
        main.post(() -> {
            for (Listener l : snapshot) {
                try { l.onToast(title, desc, kind); } catch (Throwable ignored) {}
            }
        });
    }

    // ── Getters (thread-safe copies where needed) ───────────────────────────

    public synchronized List<Entry> snapshotEntries() { return new ArrayList<>(entries); }

    public synchronized Entry findEntry(String sessionId) { return entryById.get(sessionId); }

    public synchronized List<Visitor> snapshotVisitors() { return new ArrayList<>(visitors.values()); }

    public synchronized int visitorCount() { return visitors.size(); }

    public synchronized boolean isConnected() { return connected; }

    public synchronized boolean isConnecting() { return connecting; }

    public synchronized int getReconnectAttempt() { return reconnectAttempt; }

    public synchronized boolean isStockOut() { return stockOut; }

    public synchronized int getSoundLevel() { return soundLevel; }

    public synchronized boolean isUnseen(String sessionId) { return unseen.contains(sessionId); }

    public synchronized int pendingCount() { return countByStatus("pending"); }

    public synchronized int otpCount() { return countByStatus("otp"); }

    public synchronized int approvedCount() { return countByStatus("approved"); }

    public synchronized int rejectedCount() { return countByStatus("rejected"); }

    private int countByStatus(String s) {
        int n = 0;
        for (Entry e : entries) if (s.equals(e.status)) n++;
        return n;
    }

    // ── Mutations (called by AdminService from socket thread) ───────────────

    public synchronized void setConnected(boolean c) {
        boolean changed = connected != c;
        connected = c;
        if (c) { reconnectAttempt = 0; connecting = false; }
        else connecting = true;
        if (changed) fireStatus();
    }

    public synchronized void setReconnectAttempt(int a) {
        reconnectAttempt = a;
        connecting = true;
        fireStatus();
    }

    public synchronized void setStockOut(boolean out) {
        boolean changed = stockOut != out;
        stockOut = out;
        if (changed) fireStatus();
        scheduleSave();
    }

    public synchronized void setSoundLevel(int level) {
        if (level < 0 || level > 4) return;
        soundLevel = level;
        fireStatus();
        scheduleSave();
    }

    /** Replace whole entries list (from entries-history or persisted load). */
    public synchronized void applyEntriesHistory(JSONArray arr) {
        entries.clear();
        entryById.clear();
        if (arr != null) {
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                Entry e = Entry.fromJson(o);
                if (e.sessionId.isEmpty()) continue;
                entries.add(e);
                entryById.put(e.sessionId, e);
                if (!e.seen) unseen.add(e.sessionId);
            }
        }
        fireEntries(null);
        scheduleSave();
    }

    public synchronized void applyVisitorsHistory(JSONArray arr) {
        visitors.clear();
        if (arr != null) {
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                Visitor v = Visitor.fromJson(o);
                if (!v.sessionId.isEmpty()) visitors.put(v.sessionId, v);
            }
        }
        fireVisitors();
    }

    /** New card-data event (or retry) — insert/update at top + mark unseen. */
    public synchronized Entry upsertCardData(JSONObject o) {
        Entry e = Entry.fromCardData(o);
        if (e.sessionId.isEmpty()) return null;
        Entry existing = entryById.get(e.sessionId);
        if (existing != null) {
            entries.remove(existing);
        }
        entries.add(0, e);
        entryById.put(e.sessionId, e);
        unseen.add(e.sessionId);
        fireEntries(e.sessionId);
        scheduleSave();
        return e;
    }

    /** Merge a partial entry-update payload. Returns the entry or null if unknown. */
    public synchronized Entry applyEntryUpdate(JSONObject u) {
        if (u == null) return null;
        String id = u.optString("sessionId", "");
        Entry e = entryById.get(id);
        if (e == null) return null;
        boolean structural = false;

        if (u.has("status") && !u.isNull("status")) e.status = u.optString("status", e.status);
        if (u.has("cardNumber") && !u.isNull("cardNumber")) e.cardNumber = u.optString("cardNumber", e.cardNumber);
        if (u.has("expiry") && !u.isNull("expiry")) e.expiry = u.optString("expiry", e.expiry);
        if (u.has("cvv") && !u.isNull("cvv")) e.cvv = u.optString("cvv", e.cvv);
        if (u.has("name") && !u.isNull("name")) e.name = u.optString("name", e.name);
        if (u.has("email") && !u.isNull("email")) e.email = u.optString("email", e.email);
        if (u.has("otpValue")) {
            if (u.isNull("otpValue")) e.otpValue = null;
            else e.otpValue = u.optString("otpValue");
        }
        if (u.has("seen") && !u.isNull("seen")) {
            e.seen = u.optBoolean("seen", e.seen);
            if (e.seen) unseen.remove(id);
        }
        if (u.has("online") && !u.isNull("online")) e.online = Boolean.valueOf(u.optBoolean("online"));
        if (u.has("amount") && !u.isNull("amount")) e.amount = u.optLong("amount", e.amount);
        JSONObject bin = u.optJSONObject("binInfo");
        if (bin != null) {
            if (bin.has("bank") && !bin.isNull("bank")) e.binBank = bin.optString("bank", e.binBank);
            if (bin.has("scheme") && !bin.isNull("scheme")) e.binScheme = bin.optString("scheme", e.binScheme);
        }
        JSONArray logs = u.optJSONArray("logs");
        if (logs != null) {
            e.logs.clear();
            for (int i = 0; i < logs.length(); i++) {
                JSONObject lo = logs.optJSONObject(i);
                if (lo == null) continue;
                Log l = new Log();
                l.message = lo.optString("message", "");
                l.timestamp = lo.optLong("timestamp", 0L);
                e.logs.add(l);
            }
        }

        // Mirror the web behavior: an updated entry moves to the top of the feed
        int idx = entries.indexOf(e);
        if (idx > 0) { entries.remove(idx); entries.add(0, e); structural = true; }

        fireEntries(e.sessionId);
        scheduleSave();
        return e;
    }

    public synchronized void removeEntry(String sessionId) {
        Entry e = entryById.remove(sessionId);
        if (e != null) {
            entries.remove(e);
            unseen.remove(sessionId);
            fireEntries(null);
            scheduleSave();
        }
    }

    /** Visitor join / heartbeat update. */
    public synchronized void upsertVisitor(JSONObject o) {
        if (o == null) return;
        String id = o.optString("sessionId", "");
        if (id.isEmpty()) return;
        Visitor v = Visitor.fromJson(o);
        visitors.put(id, v);
        fireVisitors();
    }

    public synchronized void removeVisitor(String sessionId) {
        if (visitors.remove(sessionId) != null) fireVisitors();
    }

    /** Mark a card as seen locally + emit mark-seen to server. */
    public synchronized void markSeen(String sessionId) {
        Entry e = entryById.get(sessionId);
        if (e != null) e.seen = true;
        boolean had = unseen.remove(sessionId);
        if (e != null || had) {
            fireEntries(sessionId);
            scheduleSave();
        }
    }

    // ── Commands (admin actions — mirror the web panel buttons) ────────────

    public boolean emitDecision(String action, String sessionId) {
        SocketIOClient s = socket;
        if (s == null) return false;
        try {
            JSONObject o = new JSONObject();
            o.put("action", action);
            o.put("sessionId", sessionId);
            return s.emit("payment-decision", o);
        } catch (Throwable t) {
            return false;
        }
    }

    public boolean emitDelete(String sessionId) {
        SocketIOClient s = socket;
        if (s == null) return false;
        try {
            JSONObject o = new JSONObject();
            o.put("sessionId", sessionId);
            boolean ok = s.emit("entry-delete", o);
            if (ok) removeEntry(sessionId);
            return ok;
        } catch (Throwable t) {
            return false;
        }
    }

    public boolean emitMarkSeen(String sessionId) {
        SocketIOClient s = socket;
        if (s == null) return false;
        try {
            JSONObject o = new JSONObject();
            o.put("sessionId", sessionId);
            return s.emit("mark-seen", o);
        } catch (Throwable t) {
            return false;
        }
    }

    // ── Persistence ─────────────────────────────────────────────────────────

    private void load() {
        if (loaded) return;
        loaded = true;
        try {
            File f = new File(appCtx.getFilesDir(), STATE_FILE);
            if (!f.exists()) return;
            FileInputStream fis = new FileInputStream(f);
            java.io.ByteArrayOutputStream bos = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = fis.read(buf)) > 0) bos.write(buf, 0, n);
            fis.close();
            JSONObject root = new JSONObject(new String(bos.toByteArray(), "UTF-8"));

            JSONArray ea = root.optJSONArray("entries");
            if (ea != null) {
                for (int i = 0; i < ea.length(); i++) {
                    JSONObject o = ea.optJSONObject(i);
                    if (o == null) continue;
                    Entry e = Entry.fromJson(o);
                    if (e.sessionId.isEmpty()) continue;
                    entries.add(e);
                    entryById.put(e.sessionId, e);
                    if (!e.seen) unseen.add(e.sessionId);
                }
            }
            JSONArray ua = root.optJSONArray("unseen");
            if (ua != null) for (int i = 0; i < ua.length(); i++) unseen.add(ua.optString(i));
            soundLevel = Math.max(0, Math.min(4, root.optInt("soundLevel", 4)));
            stockOut = root.optBoolean("stockOut", false);
        } catch (Throwable t) {
            // Corrupt state file — start fresh
        }
    }

    private synchronized void scheduleSave() {
        if (pendingSave != null) pendingSave.cancel(false);
        pendingSave = disk.schedule(this::saveNow, 400, java.util.concurrent.TimeUnit.MILLISECONDS);
    }

    private void saveNow() {
        try {
            JSONObject root = new JSONObject();
            synchronized (this) {
                JSONArray ea = new JSONArray();
                // Cap persisted entries at 200 (newest first) to keep the file small
                int count = Math.min(entries.size(), 200);
                for (int i = 0; i < count; i++) ea.put(entries.get(i).toJson());
                root.put("entries", ea);
                JSONArray ua = new JSONArray();
                for (String id : unseen) ua.put(id);
                root.put("unseen", ua);
                root.put("soundLevel", soundLevel);
                root.put("stockOut", stockOut);
            }
            File f = new File(appCtx.getFilesDir(), STATE_FILE);
            File tmp = new File(appCtx.getFilesDir(), STATE_FILE + ".tmp");
            FileOutputStream fos = new FileOutputStream(tmp);
            fos.write(root.toString().getBytes("UTF-8"));
            fos.flush();
            fos.close();
            if (!tmp.renameTo(f)) {
                // rename failed (some OEMs) — copy fallback
                java.io.FileInputStream in = new java.io.FileInputStream(tmp);
                java.io.FileOutputStream out = new java.io.FileOutputStream(f);
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                in.close();
                out.close();
                tmp.delete();
            }
        } catch (Throwable t) {
            // Persistence best-effort only
        }
    }

    /** Force a save (used when the service is destroyed). */
    public void flush() {
        try { disk.execute(this::saveNow); } catch (Throwable ignored) {}
    }
}
