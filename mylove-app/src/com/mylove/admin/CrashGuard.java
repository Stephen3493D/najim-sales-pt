package com.mylove.admin;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileWriter;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * CrashGuard — the app's black box + survival net (v5.1).
 *
 * WHY THIS EXISTS: v5.0 crashed instantly at open on the admin's phone with no
 * visible error. A full static forensic pass (APK structure, signature, DEX
 * bytecode, resources, every source file, okhttp platform probing) found no
 * deterministic defect — the failure only manifests on that specific device.
 * An unreproducible startup crash demands three guarantees:
 *
 *   1. CAPTURE  — whatever goes wrong, the exact stack trace + device info is
 *                 written to a local file that survives the crash and is
 *                 readable INSIDE the app (no adb / no developer needed).
 *   2. SURVIVE  — entry points are armored (try/catch + fallback UI) so an
 *                 exception can no longer kill the app at open.
 *   3. REPORT   — a system notification is posted the moment a report is
 *                 captured, so the admin knows to reopen and read it.
 *
 * install() is called as the FIRST statement of every process entry point
 * (SplashActivity, MainActivity, AdminService, both receivers). It is
 * idempotent and never throws.
 *
 * The handler chains to the previous (system) handler after capturing, so
 * Android's own crash bookkeeping keeps working exactly as before.
 */
public final class CrashGuard {

    private static final String APP_VERSION = "5.9";
    private static final String REPORT = "crash-log.txt";
    private static final String REPORT_OLD = "crash-log-old.txt";
    private static final String SEP = "\n────────────────────────\n";
    private static final int MAX_LOG_CHARS = 65536;   // hard cap (64 KB)
    private static final int KEEP_TAIL_CHARS = 49152; // trim target (48 KB)
    private static final String CHANNEL_DIAG = "diag_v2";
    private static final int NOTIF_ID = 990001;

    private static volatile boolean installed = false;
    private static volatile Context appCtx;

    private CrashGuard() {}

    /** Idempotent. Call first in every entry point. Never throws. */
    public static void install(Context ctx) {
        try {
            appCtx = ctx.getApplicationContext();
        } catch (Throwable ignored) {
        }
        if (installed) return;
        synchronized (CrashGuard.class) {
            if (installed) return;
            try {
                final Thread.UncaughtExceptionHandler previous =
                        Thread.getDefaultUncaughtExceptionHandler();
                Thread.setDefaultUncaughtExceptionHandler((thread, throwable) -> {
                    try {
                        writeReport("uncaught [" + (thread == null ? "?" : thread.getName()) + "]", throwable);
                    } catch (Throwable ignored) {
                    }
                    try {
                        notifyReportCaptured();
                    } catch (Throwable ignored) {
                    }
                    try {
                        if (previous != null) {
                            previous.uncaughtException(thread, throwable);
                            return;
                        }
                    } catch (Throwable ignored) {
                    }
                    android.os.Process.killProcess(android.os.Process.myPid());
                    System.exit(10);
                });
                installed = true;
            } catch (Throwable ignored) {
            }
        }
    }

    /**
     * Record a non-fatal problem (an armored code path caught something and
     * recovered). Written to the same report file, prefixed with the tag,
     * but does NOT notify and does NOT kill anything.
     *
     * v5.2: notes APPEND instead of overwriting. In v5.1 each note replaced
     * the previous entry, so the root-cause report (main-ui-build
     * ClassCastException) was silently rotated out by later symptom notes
     * (status-render NPE) — exactly why the first diagnostic round showed
     * the wrong exception. Now every entry stays in the file, oldest first,
     * so the FIRST failure is always visible at the top of the report.
     */
    public static void note(String tag, Throwable t) {
        try {
            writeReport("note [" + tag + "]", t);
        } catch (Throwable ignored) {
        }
    }

    /**
     * v5.3: append a one-line breadcrumb (no throwable) narrating what the
     * app was doing at key moments — which UI sections built, how many
     * entries existed at first render, whether the feed got children.
     * Written to the same append-only report, so any future report reads
     * like a story instead of a single (possibly symptom-only) stack.
     */
    public static void mark(String msg) {
        try {
            Context ctx = appCtx;
            if (ctx == null) return;
            appendReport("mark [" + new SimpleDateFormat("HH:mm:ss", Locale.US).format(new Date()) + "] " + msg);
        } catch (Throwable ignored) {
        }
    }

    // ── Report storage ──────────────────────────────────────────────────────

    /**
     * v5.6 — the report "exists" for UI purposes ONLY when it contains a real
     * failure (an armored path caught something, or an uncaught crash). Pure
     * breadcrumb marks (layout/state audits, repair history) are informational
     * context for WHEN something breaks — they must not surface the amber "!"
     * chip or the in-feed banner on every healthy session, which is exactly
     * what the admin kept seeing since v5.3 ("issue report still coming").
     */
    public static boolean hasReport(Context ctx) {
        try {
            String r = readReport(ctx);
            return r != null && r.length() > 0
                    && (r.contains("note [") || r.contains("uncaught ["));
        } catch (Throwable t) {
            return false;
        }
    }

    public static String readReport(Context ctx) {
        try {
            File f = new File(ctx.getFilesDir(), REPORT);
            if (!f.exists()) return null;
            FileInputStream fis = new FileInputStream(f);
            java.io.ByteArrayOutputStream bos = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = fis.read(buf)) > 0) bos.write(buf, 0, n);
            fis.close();
            return new String(bos.toByteArray(), "UTF-8");
        } catch (Throwable t) {
            return null;
        }
    }

    /** Delete the current report (keeps the rotated old one on disk). */
    public static void clearReport(Context ctx) {
        try {
            new File(ctx.getFilesDir(), REPORT).delete();
        } catch (Throwable ignored) {
        }
    }

    private static void writeReport(String kind, Throwable t) {
        Context ctx = appCtx;
        if (ctx == null) return;
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);
        pw.println("app: mylove " + APP_VERSION);
        pw.println("time: " + new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(new Date()));
        pw.println("device: " + safe(Build.MANUFACTURER) + " " + safe(Build.MODEL)
                + " · Android " + safe(Build.VERSION.RELEASE) + " (API " + Build.VERSION.SDK_INT + ")");
        pw.println("kind: " + kind);
        pw.println("exception: " + String.valueOf(t));
        pw.println("stack:");
        if (t != null) t.printStackTrace(pw);
        pw.flush();

        // v5.2: APPEND, never overwrite — the first entry is the root cause,
        // later entries are symptoms. Cap the log so note storms cannot grow
        // it unbounded (trims whole entries from the head).
        appendReport(sw.toString());
    }

    /** Shared append + cap logic for notes, marks and uncaught reports. */
    private static void appendReport(String entryText) {
        Context ctx = appCtx;
        if (ctx == null) return;
        File f = new File(ctx.getFilesDir(), REPORT);
        FileWriter fw = null;
        try {
            String existing = readReport(ctx);
            String next = (existing == null || existing.isEmpty() ? "" : existing + SEP) + entryText;
            if (next.length() > MAX_LOG_CHARS) {
                int cut = next.indexOf("app: mylove", next.length() - KEEP_TAIL_CHARS);
                if (cut > 0) next = next.substring(cut);
                else next = next.substring(next.length() - KEEP_TAIL_CHARS);
            }
            fw = new FileWriter(f, false);
            fw.write(next);
            fw.close();
        } catch (Throwable ignored) {
            try {
                if (fw != null) fw.close();
            } catch (Throwable ignored2) {
            }
        }
    }

    // ── Heads-up notification ───────────────────────────────────────────────

    private static void notifyReportCaptured() {
        final Context ctx = appCtx;
        if (ctx == null) return;
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            PendingIntent pi = null;
            try {
                Intent i = new Intent(ctx, MainActivity.class);
                i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                pi = PendingIntent.getActivity(ctx, NOTIF_ID, i,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            } catch (Throwable ignored) {
            }

            Notification.Builder b;
            if (Build.VERSION.SDK_INT >= 26) {
                try {
                    NotificationChannel ch = new NotificationChannel(CHANNEL_DIAG,
                            "Issue Reports", NotificationManager.IMPORTANCE_HIGH);
                    ch.setDescription("Captured issue reports — open the app to view");
                    nm.createNotificationChannel(ch);
                } catch (Throwable ignored) {
                }
                b = new Notification.Builder(ctx, CHANNEL_DIAG);
            } else {
                b = new Notification.Builder(ctx);
                try {
                    b.setPriority(Notification.PRIORITY_HIGH);
                } catch (Throwable ignored) {
                }
            }
            Notification n = b
                    .setSmallIcon(R.drawable.ic_stat)
                    .setContentTitle("mylove — issue report captured")
                    .setContentText("The app caught a problem and saved the details. Tap to view.")
                    .setContentIntent(pi)
                    .setAutoCancel(true)
                    .setColor(0xFF000000)
                    .build();
            nm.notify(NOTIF_ID, n);
        } catch (Throwable ignored) {
        }
    }

    private static String safe(String s) {
        return s == null ? "?" : s;
    }
}
