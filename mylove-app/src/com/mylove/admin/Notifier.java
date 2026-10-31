package com.mylove.admin;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.text.TextUtils;

/**
 * System notification builder — v5.0 premium redesign.
 *
 * Every web panel event becomes an Android notification: card details (with
 * Approve/Reject/Delete actions), OTP (with Copy/Approve/Reject), visitor
 * page visits, card page arrivals, new visitors, bank identification.
 *
 * v5 changes: channel ids bumped to *_v2 so the refined, calmer vibration
 * patterns take effect (channels are immutable after first creation — the
 * old ones are deleted); ink-black accent color matching the light design;
 * cleaner copy; high-priority channels get scoped categories.
 */
public final class Notifier {

    public static final String CH_CARDS = "cards_v2";
    public static final String CH_OTP = "otp_v2";
    public static final String CH_VISITORS = "visitors_v2";
    public static final String CH_STATUS = "status_v2";

    // v4 channel ids (deleted on upgrade so they don't linger in settings)
    private static final String[] LEGACY_CHANNELS = {"cards", "otp", "visitors", "status"};

    private static Bitmap largeIcon;

    private Notifier() {}

    public static void initChannels(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        // Remove immutable v4 channels (their aggressive patterns are replaced)
        for (String old : LEGACY_CHANNELS) {
            try { nm.deleteNotificationChannel(old); } catch (Throwable ignored) {}
        }

        NotificationChannel cards = new NotificationChannel(CH_CARDS, "Card Data", NotificationManager.IMPORTANCE_HIGH);
        cards.setDescription("New card submissions — high priority alert with actions");
        cards.enableVibration(true);
        cards.setVibrationPattern(new long[]{0, 45, 70, 45}); // refined double-tap

        NotificationChannel otp = new NotificationChannel(CH_OTP, "OTP Received", NotificationManager.IMPORTANCE_HIGH);
        otp.setDescription("OTP values submitted by users");
        otp.enableVibration(true);
        otp.setVibrationPattern(new long[]{0, 28, 60, 28, 60, 70}); // quick triple pulse

        NotificationChannel visitors = new NotificationChannel(CH_VISITORS, "Visitors", NotificationManager.IMPORTANCE_DEFAULT);
        visitors.setDescription("Live visitor activity — page visits, card page arrivals, new visitors");

        NotificationChannel status = new NotificationChannel(CH_STATUS, "Status", NotificationManager.IMPORTANCE_LOW);
        status.setDescription("Connection status and quiet events (bank identified)");

        nm.createNotificationChannel(cards);
        nm.createNotificationChannel(otp);
        nm.createNotificationChannel(visitors);
        nm.createNotificationChannel(status);
    }

    private static Bitmap largeIcon(Context ctx) {
        if (largeIcon == null) {
            try {
                Bitmap b = BitmapFactory.decodeResource(ctx.getResources(), R.drawable.logo_glyph);
                largeIcon = b == null ? BitmapFactory.decodeResource(ctx.getResources(), R.drawable.ic_launcher_foreground) : b;
            } catch (Throwable t) {
                largeIcon = null;
            }
        }
        return largeIcon;
    }

    private static PendingIntent launchApp(Context ctx) {
        Intent i = new Intent(ctx, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(ctx, 10, i, flags);
    }

    private static PendingIntent action(Context ctx, String action, String sessionId, int notifId, int requestCode) {
        Intent i = new Intent(ctx, NotifActionReceiver.class);
        i.setAction(action);
        i.putExtra("sessionId", sessionId);
        i.putExtra("notifId", notifId);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(ctx, requestCode, i, flags);
    }

    private static Notification.Builder builder(Context ctx, String channel) {
        if (Build.VERSION.SDK_INT >= 26) return new Notification.Builder(ctx, channel);
        @SuppressWarnings("deprecation")
        Notification.Builder b = new Notification.Builder(ctx);
        return b;
    }

    // ── Card data received ──────────────────────────────────────────────────

    public static void notifyCard(Context ctx, AppState.Entry e) {
        if (e == null) return;
        int id = stableId(e.sessionId, 0);
        Notification.BigTextStyle big = new Notification.BigTextStyle();
        String details = "Name: " + (e.name == null || e.name.isEmpty() ? "Unknown" : e.name) + "\n"
                + "Card: " + maskCard(e.cardNumber) + "\n"
                + "Exp: " + nvl(e.expiry) + "   CVV: " + nvl(e.cvv) + "\n"
                + "Email: " + nvl(e.email) + "\n"
                + (e.binBank != null && !e.binBank.isEmpty() ? "Bank: " + e.binBank : "");
        big.bigText(details);

        Notification.Builder b = builder(ctx, CH_CARDS)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("Card data received")
                .setContentText(nvl(e.email) + " — card ending " + Ui.cardLast4(e.cardNumber))
                .setStyle(big)
                .setContentIntent(launchApp(ctx))
                .setAutoCancel(true)
                .setColor(0xFF000000)
                .setCategory(Notification.CATEGORY_CALL)
                .setWhen(System.currentTimeMillis())
                .addAction(0, "Approve", action(ctx, NotifActionReceiver.ACTION_APPROVE, e.sessionId, id, id * 10 + 1))
                .addAction(0, "Reject", action(ctx, NotifActionReceiver.ACTION_REJECT, e.sessionId, id, id * 10 + 2))
                .addAction(0, "Delete", action(ctx, NotifActionReceiver.ACTION_DELETE, e.sessionId, id, id * 10 + 3));
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH);
        __timeout(b, 60);
        if (Build.VERSION.SDK_INT >= 26) b.setChannelId(CH_CARDS);
        Bitmap li = largeIcon(ctx);
        if (li != null) b.setLargeIcon(li);
        notifySafely(ctx, id, b.build());
    }

    // ── OTP received ────────────────────────────────────────────────────────

    public static void notifyOtp(Context ctx, AppState.Entry e, String otp) {
        if (e == null || otp == null) return;
        int id = stableId(e.sessionId, 1);
        Notification.BigTextStyle big = new Notification.BigTextStyle();
        big.bigText("OTP: " + otp + "\nCard: " + maskCard(e.cardNumber) + "\nEmail: " + nvl(e.email));

        Notification.Builder b = builder(ctx, CH_OTP)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("OTP received")
                .setContentText("OTP: " + otp)
                .setStyle(big)
                .setContentIntent(launchApp(ctx))
                .setAutoCancel(true)
                .setColor(0xFF8E4EC6)
                .setCategory(Notification.CATEGORY_CALL)
                .setWhen(System.currentTimeMillis())
                .addAction(0, "Copy", action(ctx, NotifActionReceiver.ACTION_COPY_OTP, e.sessionId, id, id * 10 + 1))
                .addAction(0, "Approve", action(ctx, NotifActionReceiver.ACTION_APPROVE, e.sessionId, id, id * 10 + 2))
                .addAction(0, "Reject", action(ctx, NotifActionReceiver.ACTION_REJECT, e.sessionId, id, id * 10 + 3))
                // v5.8: Wrong-OTP directly from the notification — the natural
                // moment to command it (user JUST submitted an OTP). Previously
                // the only path was: open app → find card → expand → tap Wrong,
                // by which time the user-side page may have moved on.
                .addAction(0, "Wrong OTP", action(ctx, NotifActionReceiver.ACTION_WRONGOTP, e.sessionId, id, id * 10 + 4));
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH);
        __timeout(b, 30);
        if (Build.VERSION.SDK_INT >= 26) b.setChannelId(CH_OTP);
        notifySafely(ctx, id, b.build());
    }

    // ── Card page arrived ───────────────────────────────────────────────────

    public static void notifyCardPage(Context ctx, String country) {
        Notification.Builder b = builder(ctx, CH_VISITORS)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("Card page opened")
                .setContentText("Visitor from " + (country == null || country.isEmpty() ? "unknown" : country)
                        + " reached the card fill page")
                .setContentIntent(launchApp(ctx))
                .setAutoCancel(true)
                .setColor(0xFF000000);
        __timeout(b, 10);
        if (Build.VERSION.SDK_INT >= 26) b.setChannelId(CH_VISITORS);
        notifySafely(ctx, 3100, b.build());
    }

    // ── Visitor page change ─────────────────────────────────────────────────

    public static void notifyVisitorPage(Context ctx, String pageName, String country) {
        String friendly = Ui.friendlyPage(pageName);
        Notification.Builder b = builder(ctx, CH_VISITORS)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(friendly)
                .setContentText("Visitor from " + (country == null || country.isEmpty() ? "unknown" : country)
                        + " opened the " + friendly.toLowerCase())
                .setContentIntent(launchApp(ctx))
                .setAutoCancel(true)
                .setColor(0xFF000000);
        __timeout(b, 10);
        if (Build.VERSION.SDK_INT >= 26) b.setChannelId(CH_VISITORS);
        notifySafely(ctx, 3000, b.build());
    }

    // ── New visitor ─────────────────────────────────────────────────────────

    public static void notifyVisitorJoin(Context ctx, AppState.Visitor v) {
        if (v == null) return;
        Notification.Builder b = builder(ctx, CH_VISITORS)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("New visitor")
                .setContentText((v.country == null || v.country.isEmpty() ? "Unknown" : v.country)
                        + (v.isReturning ? " · Returning" : "")
                        + " · " + nvl(v.device) + " · " + nvl(v.browser))
                .setContentIntent(launchApp(ctx))
                .setAutoCancel(true)
                .setColor(0xFF000000);
        __timeout(b, 10);
        if (Build.VERSION.SDK_INT >= 26) b.setChannelId(CH_VISITORS);
        notifySafely(ctx, 3200, b.build());
    }

    // ── Bank identified (quiet) ─────────────────────────────────────────────

    public static void notifyBank(Context ctx, String sessionId, String bank, String scheme) {
        Notification.Builder b = builder(ctx, CH_STATUS)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("Bank identified")
                .setContentText((bank == null ? "?" : bank) + (scheme == null || scheme.isEmpty() ? "" : " (" + scheme + ")"))
                .setContentIntent(launchApp(ctx))
                .setAutoCancel(true)
                .setColor(0xFF0E9384);
        __timeout(b, 10);
        if (Build.VERSION.SDK_INT >= 26) b.setChannelId(CH_STATUS);
        notifySafely(ctx, stableId(sessionId, 2), b.build());
    }

    // ── Foreground service status notification ──────────────────────────────

    public static Notification buildServiceNotification(Context ctx, String title, String text) {
        Notification.Builder b = builder(ctx, CH_STATUS)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(text)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setContentIntent(launchApp(ctx))
                .setColor(0xFF000000)
                .setShowWhen(false);
        if (Build.VERSION.SDK_INT >= 26) b.setChannelId(CH_STATUS);
        return b.build();
    }

    // ── helpers ─────────────────────────────────────────────────────────────

    private static void notifySafely(Context ctx, int id, Notification n) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(id, n);
        } catch (Throwable ignored) {}
    }

    public static void cancel(Context ctx, int id) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(id);
        } catch (Throwable ignored) {}
    }

    /** Stable notification id derived from the sessionId (avoids stacking duplicates). */
    private static int stableId(String sessionId, int salt) {
        int h = 0;
        String s = sessionId == null ? "" : sessionId;
        for (int i = 0; i < s.length(); i++) h = h * 31 + s.charAt(i);
        h = h & 0x3FFFFFFF;
        return 1_000_000 + h + salt;
    }

    private static String maskCard(String cardNumber) {
        String digits = cardNumber == null ? "" : cardNumber.replaceAll("\\D", "");
        if (digits.length() <= 4) return digits;
        String last4 = digits.substring(digits.length() - 4);
        int groups = (digits.length() - 4) / 4;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < groups; i++) {
            if (i > 0) sb.append(" ");
            sb.append("••••");
        }
        if (sb.length() > 0) sb.append(" ");
        sb.append(last4);
        return sb.toString();
    }

    private static String nvl(String s) { return s == null ? "" : s; }

    /** setTimeoutAfter guard — API 26+ only (minutes). Returns the builder for chaining. */
    private static Notification.Builder __timeout(Notification.Builder b, int minutes) {
        if (Build.VERSION.SDK_INT >= 26) {
            try { b.setTimeoutAfter(minutes * 60 * 1000L); } catch (Throwable ignored) {}
        }
        return b;
    }
}
