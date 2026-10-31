package com.mylove.admin;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.DecelerateInterpolator;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Shared UI helpers — v5.0 "World-Time" premium design system.
 *
 * Design language (adapted from the Nixtio "World Time" Dribbble shot):
 *  - LIGHT MONOCHROME: warm-neutral grey canvas, pure white cards, ink-black
 *    typography. Zero decorative color — color appears ONLY as micro-accents
 *    for semantics (status dots, live indicators).
 *  - INVERTED SELECTION: the signature move — selected/active states flip to
 *    solid ink-black surfaces with white content ("dark mode within light
 *    mode").
 *  - BOLD EDITORIAL TYPE: massive tight-tracked headings (sans-serif-black,
 *    negative letter-spacing), medium-weight titles, tracked uppercase
 *    micro-labels, tabular-feeling monospace digits.
 *  - SOFT GEOMETRY: 22dp card radii, 28dp sheet radii, fully-rounded capsule
 *    pills and circular icon buttons.
 *  - RHYTHM: 8dp grid; 20dp screen edges; 18dp card padding; 10dp gaps.
 */
public final class Ui {

    private Ui() {}

    // ── Color tokens ─────────────────────────────────────────────────────────
    // v5.6: the palette is now RUNTIME-MUTABLE (day ⇄ night in-app toggle).
    // Every view is built from these tokens, so swapping them + rebuilding the
    // UI re-themes the whole app. Do NOT make these final again.
    // Canvas & surfaces
    public static int BG        = Color.parseColor("#F4F4F6"); // app canvas (light cool grey)
    public static int SURFACE   = Color.parseColor("#FFFFFF"); // cards
    public static int SURFACE2  = Color.parseColor("#F6F6F8"); // inset surfaces (log boxes, wells)
    public static int HAIR      = Color.parseColor("#EDEDF0"); // hairline strokes/dividers
    public static int INK       = Color.parseColor("#000000"); // primary text + inverted surfaces
    public static int ON_INK    = Color.parseColor("#FFFFFF"); // content on inverted surfaces
    public static int INK_SOFT  = Color.parseColor("#8E8E93"); // secondary text
    public static int INK_FAINT = Color.parseColor("#C7C7CC"); // tertiary text / placeholders
    // v5.6 theme-aware replacements for the previously hardcoded greys
    public static int BAR_OFF   = Color.parseColor("#D9D9DE"); // signal bars, off state
    public static int DOT_OFF   = Color.parseColor("#C7C7CC"); // status dots, off state
    public static int GRABBER   = Color.parseColor("#DDDDE3"); // sheet grabber handle

    // Functional micro-accents — used ONLY for status dots, semantic labels,
    // and live indicators. Never for chrome / large fills.
    public static int GREEN   = Color.parseColor("#1BAA4D");
    public static int RED     = Color.parseColor("#E5484D");
    public static int BLUE    = Color.parseColor("#3E63DD");
    public static int AMBER   = Color.parseColor("#F5A524");
    public static int PURPLE  = Color.parseColor("#8E4EC6");
    public static int TEAL    = Color.parseColor("#0E9384");

    // Legacy aliases (kept so untouched classes keep compiling; same values as v4).
    public static final int TEXT      = Color.parseColor("#000000");
    public static final int TEXT_DIM  = Color.parseColor("#8E8E93");
    public static final int TEXT_FAINT= Color.parseColor("#C7C7CC");
    public static final int BORDER    = Color.parseColor("#EDEDF0");
    public static final int BORDER2   = Color.parseColor("#E3E3E8");

    // ── v5.6: Day / Night theme engine ─────────────────────────────────────
    /** True while the night palette is active. Read directly where a branch
     *  is cheaper than a token (e.g. system-bar icon flags). */
    public static boolean NIGHT = false;
    private static boolean inited = false;

    /** Load the persisted theme and apply it. Call before building any UI
     *  (both activities call it as their first act). Idempotent, never throws. */
    public static void init(Context c) {
        try {
            boolean night = c.getSharedPreferences("mylove_ui", Context.MODE_PRIVATE)
                    .getBoolean("night", false);
            applyTheme(night);
            inited = true;
        } catch (Throwable t) {
            applyTheme(false);
        }
    }

    /** Persist + apply the theme choice. */
    public static void setNight(Context c, boolean night) {
        try {
            c.getSharedPreferences("mylove_ui", Context.MODE_PRIVATE)
                    .edit().putBoolean("night", night).apply();
        } catch (Throwable ignored) {
        }
        applyTheme(night);
    }

    /**
     * Swap every color token. NIGHT keeps the exact same design language —
     * light text on near-black canvas, and the signature INVERSION flips:
     * the "inverted" elements (LIVE pill, unseen cards, OTP bar, primary nav
     * button) become WHITE surfaces with near-black content, which reads as
     * the same bold move on a dark canvas.
     */
    public static void applyTheme(boolean night) {
        NIGHT = night;
        if (!night) {
            BG        = Color.parseColor("#F4F4F6");
            SURFACE   = Color.parseColor("#FFFFFF");
            SURFACE2  = Color.parseColor("#F6F6F8");
            HAIR      = Color.parseColor("#EDEDF0");
            INK       = Color.parseColor("#000000");
            ON_INK    = Color.parseColor("#FFFFFF");
            INK_SOFT  = Color.parseColor("#8E8E93");
            INK_FAINT = Color.parseColor("#C7C7CC");
            BAR_OFF   = Color.parseColor("#D9D9DE");
            DOT_OFF   = Color.parseColor("#C7C7CC");
            GRABBER   = Color.parseColor("#DDDDE3");
            GREEN   = Color.parseColor("#1BAA4D");
            RED     = Color.parseColor("#E5484D");
            BLUE    = Color.parseColor("#3E63DD");
            AMBER   = Color.parseColor("#F5A524");
            PURPLE  = Color.parseColor("#8E4EC6");
            TEAL    = Color.parseColor("#0E9384");
        } else {
            BG        = Color.parseColor("#0C0C10");
            SURFACE   = Color.parseColor("#16161C");
            SURFACE2  = Color.parseColor("#1E1E26");
            HAIR      = Color.parseColor("#2A2A34");
            INK       = Color.parseColor("#F4F4F7"); // text + inverted (now white) surfaces
            ON_INK    = Color.parseColor("#101014"); // content on inverted surfaces
            INK_SOFT  = Color.parseColor("#9B9BA4");
            INK_FAINT = Color.parseColor("#5A5A64");
            BAR_OFF   = Color.parseColor("#3A3A46");
            DOT_OFF   = Color.parseColor("#4A4A54");
            GRABBER   = Color.parseColor("#4C4C58");
            GREEN   = Color.parseColor("#30C168");
            RED     = Color.parseColor("#FF7075");
            BLUE    = Color.parseColor("#7A8DFF");
            AMBER   = Color.parseColor("#FFB226");
            PURPLE  = Color.parseColor("#A880DD");
            TEAL    = Color.parseColor("#33C3B0");
        }
    }

    // ── Geometry constants (dp) ──────────────────────────────────────────────
    public static final float RADIUS_CARD  = 22f;
    public static final float RADIUS_SHEET = 28f;
    public static final float RADIUS_INNER = 14f;
    public static final float RADIUS_CHIP  = 12f;

    // ── Unit helpers ─────────────────────────────────────────────────────────

    public static int dp(Context c, float v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, c.getResources().getDisplayMetrics());
    }

    public static int sp(Context c, float v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, v, c.getResources().getDisplayMetrics());
    }

    // ── Typography ───────────────────────────────────────────────────────────

    /** Body text. bold → sans-serif-medium. */
    public static TextView text(Context c, String s, float sizeSp, int color, boolean bold) {
        TextView t = new TextView(c);
        t.setText(s == null ? "" : s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        return t;
    }

    /** Display / hero text: heavy weight, tight tracking (the "big clock" look). */
    public static TextView display(Context c, String s, float sizeSp, int color) {
        TextView t = new TextView(c);
        t.setText(s == null ? "" : s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp);
        t.setTextColor(color);
        t.setTypeface(Typeface.create("sans-serif-black", Typeface.NORMAL));
        t.setLetterSpacing(-0.02f);
        t.setLineSpacing(0, 0.95f);
        return t;
    }

    /** Tracked uppercase micro-label (list captions, section eyebrows). */
    public static TextView caps(Context c, String s, float sizeSp, int color) {
        TextView t = text(c, s, sizeSp, color, true);
        t.setAllCaps(true);
        t.setLetterSpacing(0.12f);
        return t;
    }

    /** Monospace digits (card numbers, OTP, times). */
    public static TextView mono(Context c, String s, float sizeSp, int color, boolean bold) {
        TextView t = text(c, s, sizeSp, color, bold);
        t.setTypeface(bold ? Typeface.create("monospace", Typeface.BOLD) : Typeface.MONOSPACE);
        return t;
    }

    // ── Shapes ───────────────────────────────────────────────────────────────

    /** Rounded rectangle drawable. */
    public static GradientDrawable rounded(Context c, int fill, int stroke, float strokeDp, float radiusDp) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(fill);
        if (stroke != 0 && strokeDp > 0) d.setStroke(dp(c, strokeDp), stroke);
        d.setCornerRadius(dp(c, radiusDp));
        return d;
    }

    /** Capsule (fully rounded pill) sized by its height. */
    public static GradientDrawable capsule(Context c, int fill, int stroke, float strokeDp, int heightDp) {
        return rounded(c, fill, stroke, strokeDp, heightDp / 2f);
    }

    /** Circle drawable (for dots, avatar rings). */
    public static GradientDrawable circle(Context c, int fill) {
        GradientDrawable d = new GradientDrawable();
        d.setShape(GradientDrawable.OVAL);
        d.setColor(fill);
        return d;
    }

    /** Hairline divider view. */
    public static View hairline(Context c) {
        View v = new View(c);
        LinearLayout.LayoutParams lp = lpLinear(-1, Math.max(1, dp(c, 0.75f)));
        v.setLayoutParams(lp);
        v.setBackgroundColor(HAIR);
        return v;
    }

    /** Wrap a background drawable in a subtle ink ripple (API 21+). */
    public static RippleDrawable ripple(android.graphics.drawable.Drawable content, int rippleColor) {
        return new RippleDrawable(ColorStateList.valueOf(withAlpha(rippleColor, 0.10f)), content, null);
    }

    /**
     * v5.2 — safely extract the GradientDrawable behind a view background that
     * may be wrapped in a ripple/layer drawable. A blind cast of
     * getBackground() to GradientDrawable throws ClassCastException whenever
     * the background was set through ripple(...) — exactly the bug that made
     * the app crash at open since v5.0. This walks the wrapper chain instead
     * and returns null when no GradientDrawable is found (callers null-check).
     */
    public static GradientDrawable unwrapDrawable(android.graphics.drawable.Drawable d) {
        for (int i = 0; d != null && i < 8; i++) {
            if (d instanceof GradientDrawable) return (GradientDrawable) d;
            if (d instanceof android.graphics.drawable.RippleDrawable) {
                d = ((android.graphics.drawable.RippleDrawable) d).getDrawable(0);
            } else if (d instanceof android.graphics.drawable.LayerDrawable) {
                d = ((android.graphics.drawable.LayerDrawable) d).getDrawable(0);
            } else {
                return null;
            }
        }
        return null;
    }

    /**
     * Premium press feedback: subtle scale-down while touched, springy settle
     * on release. Pair with a ripple background and a Haptics call on the
     * click listener. v5.6: deceleration on the way out (instead of the flat
     * default) makes every control settle like a physical button.
     */
    public static void press(View v) {
        v.setOnTouchListener((view, e) -> {
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    view.animate().scaleX(0.965f).scaleY(0.965f).setDuration(80).start();
                    break;
                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL:
                    view.animate().scaleX(1f).scaleY(1f).setDuration(170)
                            .setInterpolator(new DecelerateInterpolator(1.6f)).start();
                    break;
            }
            return false; // let click listener still fire
        });
    }

    /** v5.6 — shared deceleration for entrance choreography. */
    public static DecelerateInterpolator decel() {
        return new DecelerateInterpolator(1.35f);
    }

    /** Small uppercase status label — outline pill with colored text (micro-accent). */
    public static TextView badge(Context c, String label, int color) {
        TextView t = text(c, label, 8.5f, color, true);
        t.setAllCaps(true);
        t.setLetterSpacing(0.10f);
        t.setPadding(dp(c, 9), dp(c, 3), dp(c, 9), dp(c, 3));
        GradientDrawable d = new GradientDrawable();
        d.setColor(withAlpha(color, 0.08f));
        d.setCornerRadius(dp(c, 7));
        d.setStroke(Math.max(1, dp(c, 0.75f)), withAlpha(color, 0.25f));
        t.setBackground(d);
        return t;
    }

    public static int withAlpha(int color, float alpha) {
        int a = Math.max(0, Math.min(255, Math.round(alpha * 255)));
        return (a << 24) | (color & 0x00FFFFFF);
    }

    // ── Semantics ────────────────────────────────────────────────────────────

    public static int statusColor(String status) {
        switch (status == null ? "" : status) {
            case "approved": return GREEN;
            case "rejected": return RED;
            case "otp":      return PURPLE;
            default:         return BLUE;
        }
    }

    public static String statusLabel(String status) {
        switch (status == null ? "" : status) {
            case "approved": return "Approved";
            case "rejected": return "Rejected";
            case "otp":      return "OTP";
            default:         return "Pending";
        }
    }

    // ── Formatters (unchanged behavior) ──────────────────────────────────────

    private static final SimpleDateFormat TIME_FMT = new SimpleDateFormat("HH:mm:ss", Locale.US);

    public static synchronized String formatTime(long ts) {
        if (ts <= 0) return "--:--:--";
        return TIME_FMT.format(new Date(ts));
    }

    public static String formatAgo(long ts) {
        if (ts <= 0) return "—";
        long s = (System.currentTimeMillis() - ts) / 1000;
        if (s < 5) return "now";
        if (s < 60) return s + "s ago";
        if (s < 3600) return (s / 60) + "m ago";
        return (s / 3600) + "h ago";
    }

    /** Mask an IP for display: 103.21.•••.••• */
    public static String maskIp(String ip) {
        if (ip == null || ip.isEmpty()) return "—";
        String[] parts = ip.split("\\.");
        if (parts.length == 4) {
            return parts[0] + "." + parts[1] + ".•••.•••";
        }
        return ip;
    }

    /** Country code → flag emoji (IN → 🇮🇳). Falls back to the code itself. */
    public static String flagOf(String countryCode) {
        if (countryCode == null || countryCode.length() != 2) return "";
        try {
            int base = 0x1F1E6 - 'A';
            char hi = (char) (base + Character.toUpperCase(countryCode.charAt(0)));
            char lo = (char) (base + Character.toUpperCase(countryCode.charAt(1)));
            return new String(Character.toChars(hi)) + new String(Character.toChars(lo));
        } catch (Throwable t) {
            return "";
        }
    }

    public static String friendlyPage(String pageName) {
        if (pageName == null) return "unknown";
        switch (pageName) {
            case "cart":    return "Cart Page";
            case "contact": return "Phone Fill Page";
            case "methods": return "Payment Modes Page";
            case "card":    return "Card Fill Page";
            default:        return pageName;
        }
    }

    /** Amount in paise → ₹ string. */
    public static String formatAmount(long paise) {
        long rupees = paise / 100;
        return "₹" + rupees;
    }

    /** Last 4 digits of a card number, padded with •. */
    public static String cardLast4(String cardNumber) {
        String digits = cardNumber == null ? "" : cardNumber.replaceAll("\\D", "");
        String last4 = digits.length() >= 4 ? digits.substring(digits.length() - 4) : digits;
        while (last4.length() < 4) last4 = "•" + last4;
        return last4;
    }

    /** Millis → "1.2s" / "45s" / "3m" (connection latency display). */
    public static String formatLatency(long ms) {
        if (ms <= 0) return "—";
        if (ms < 1000) return ms + "ms";
        if (ms < 60_000) return String.format(Locale.US, "%.1fs", ms / 1000f);
        return (ms / 60_000) + "m";
    }

    // ── Stroke icons ─────────────────────────────────────────────────────────
    // Geometric 2dp-stroke line icons drawn as paths — matches the reference
    // design's outlined icon set without shipping vector assets.

    /** A View that strokes a given path on a 24×24 unit grid. */
    public static class IconView extends View {
        private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path path;
        private final float strokeDp;
        private final int color;

        public IconView(Context c, Path path, int color, float strokeDp) {
            super(c);
            this.path = path;
            this.color = color;
            this.strokeDp = strokeDp;
            paint.setStyle(Paint.Style.STROKE);
            paint.setStrokeCap(Paint.Cap.ROUND);
            paint.setStrokeJoin(Paint.Join.ROUND);
        }

        public void setColor(int newColor) {
            paint.setColor(newColor);
            invalidate();
        }

        @Override protected void onDraw(Canvas canvas) {
            float scale = Math.min(getWidth(), getHeight()) / 24f;
            if (scale <= 0f) return; // v5.3: zero-size view — nothing to draw (avoids Infinity stroke width)
            paint.setStrokeWidth(dp(getContext(), strokeDp) / scale);
            paint.setColor(color);
            canvas.save();
            canvas.scale(scale, scale);
            canvas.drawPath(path, paint);
            canvas.restore();
        }

        public IconView into(ViewGroup parent, int wDp, int hDp, LinearLayout.LayoutParams lp) {
            lp.width = dp(getContext(), wDp);
            lp.height = dp(getContext(), hDp);
            setLayoutParams(lp);
            parent.addView(this);
            return this;
        }
    }

    private static Path p(float... pts) {
        Path path = new Path();
        if (pts.length < 2) return path;
        path.moveTo(pts[0], pts[1]);
        for (int i = 2; i + 1 < pts.length; i += 2) path.lineTo(pts[i], pts[i + 1]);
        return path;
    }

    /** Right-pointing chevron. */
    public static Path iconChevron() {
        return p(9, 5, 15, 12, 9, 19);
    }

    /** Refresh / reconnect (arc + arrowhead). */
    public static Path iconRefresh() {
        Path path = new Path();
        path.addArc(4.5f, 4.5f, 19.5f, 19.5f, 30, 280);
        path.moveTo(15.5f, 3.2f);
        path.lineTo(20, 7.4f);
        path.lineTo(15.2f, 9.6f);
        return path;
    }

    /** Shield (battery optimization). */
    public static Path iconShield() {
        Path path = new Path();
        path.moveTo(12, 3);
        path.lineTo(19, 6);
        path.cubicTo(19, 13.5f, 16.2f, 17.8f, 12, 21);
        path.cubicTo(7.8f, 17.8f, 5, 13.5f, 5, 6);
        path.close();
        path.moveTo(9.2f, 11.6f);
        path.lineTo(11, 13.4f);
        path.lineTo(15, 9.2f);
        return path;
    }

    /** Info (i in circle). */
    public static Path iconInfo() {
        Path path = new Path();
        path.addCircle(12, 12, 8.75f, Path.Direction.CW);
        path.moveTo(12, 10.8f);
        path.lineTo(12, 16.4f);
        return path;
    }

    /** Copy (two rounded sheets). */
    public static Path iconCopy() {
        Path path = new Path();
        path.moveTo(9, 2.5f);
        path.lineTo(15.5f, 2.5f);
        path.cubicTo(17.2f, 2.5f, 18, 3.3f, 18, 5f);
        path.lineTo(18, 14.5f);
        path.moveTo(6, 5.5f);
        path.cubicTo(6, 4.4f, 6.9f, 3.5f, 8, 3.5f);
        path.moveTo(6, 5.5f);
        path.lineTo(6, 19);
        path.cubicTo(6, 20.1f, 6.9f, 21, 8, 21);
        path.lineTo(16, 21);
        path.cubicTo(17.1f, 21, 18, 20.1f, 18, 19);
        return path;
    }

    /** Volume / sound (speaker + waves). */
    public static Path iconVolume() {
        Path path = new Path();
        path.moveTo(3.5f, 9.5f);
        path.lineTo(7, 9.5f);
        path.lineTo(11.5f, 5.5f);
        path.lineTo(11.5f, 18.5f);
        path.lineTo(7, 14.5f);
        path.lineTo(3.5f, 14.5f);
        path.close();
        path.moveTo(15, 9.5f);
        path.cubicTo(16.6f, 10.8f, 16.6f, 13.2f, 15, 14.5f);
        path.moveTo(17.8f, 7f);
        path.cubicTo(20.6f, 9.6f, 20.6f, 14.4f, 17.8f, 17f);
        return path;
    }

    /** Eye / visitors (two eyes-ish: use a globe). */
    public static Path iconGlobe() {
        Path path = new Path();
        path.addCircle(12, 12, 8.75f, Path.Direction.CW);
        path.moveTo(3.25f, 12);
        path.lineTo(20.75f, 12);
        path.moveTo(12, 3.25f);
        path.cubicTo(15.5f, 6.5f, 15.5f, 17.5f, 12, 20.75f);
        path.cubicTo(8.5f, 17.5f, 8.5f, 6.5f, 12, 3.25f);
        return path;
    }

    /** Close / dismiss ×. */
    public static Path iconClose() {
        return p(6, 6, 18, 18, 6, 18, 18, 6);
    }

    /** Check ✓ (approve). */
    public static Path iconCheck() {
        return p(5, 12.5f, 9.5f, 17, 19, 7);
    }

    /** Lightning bolt (connection/speed). */
    public static Path iconBolt() {
        Path path = new Path();
        path.moveTo(13.2f, 2.5f);
        path.lineTo(5.5f, 13.5f);
        path.lineTo(11, 13.5f);
        path.lineTo(10.2f, 21.5f);
        path.lineTo(18.5f, 10.2f);
        path.lineTo(12.6f, 10.2f);
        path.close();
        return path;
    }

    /** Sun (shown in NIGHT mode — tapping switches to day). */
    public static Path iconSun() {
        Path path = new Path();
        path.addCircle(12, 12, 4.4f, Path.Direction.CW);
        // 8 rays
        path.moveTo(12, 2.6f);  path.lineTo(12, 5.2f);
        path.moveTo(12, 18.8f); path.lineTo(12, 21.4f);
        path.moveTo(2.6f, 12);  path.lineTo(5.2f, 12);
        path.moveTo(18.8f, 12); path.lineTo(21.4f, 12);
        path.moveTo(5.4f, 5.4f);  path.lineTo(7.2f, 7.2f);
        path.moveTo(16.8f, 16.8f); path.lineTo(18.6f, 18.6f);
        path.moveTo(18.6f, 5.4f);  path.lineTo(16.8f, 7.2f);
        path.moveTo(5.4f, 18.6f);  path.lineTo(7.2f, 16.8f);
        return path;
    }

    /** Moon crescent (shown in DAY mode — tapping switches to night). */
    public static Path iconMoon() {
        Path path = new Path();
        path.addArc(4.5f, 4.5f, 19.5f, 19.5f, 55, 250); // outer crescent
        path.moveTo(15.2f, 4.6f);
        path.cubicTo(10.4f, 6.6f, 8.6f, 10.8f, 9.4f, 15.2f);
        path.cubicTo(9.9f, 17.8f, 11.4f, 19.8f, 13.6f, 20.9f);
        path.cubicTo(8.2f, 20.4f, 4.6f, 16.2f, 4.6f, 12.0f);
        path.cubicTo(4.6f, 7.5f, 8.6f, 3.6f, 13.4f, 3.6f);
        path.close();
        return path;
    }

    // ── Flow layout (unchanged) ──────────────────────────────────────────────

    /** Simple flow layout that wraps children onto new lines (used for chip rows). */
    public static class Flow extends ViewGroup {
        private final int hGap, vGap;

        public Flow(Context c, int hGapDp, int vGapDp) {
            super(c);
            this.hGap = dp(c, hGapDp);
            this.vGap = dp(c, vGapDp);
        }

        @Override protected void onMeasure(int widthSpec, int heightSpec) {
            int width = View.MeasureSpec.getSize(widthSpec);
            int mode = View.MeasureSpec.getMode(widthSpec);
            int x = getPaddingLeft(), y = getPaddingTop(), rowH = 0;
            for (int i = 0; i < getChildCount(); i++) {
                View child = getChildAt(i);
                if (child.getVisibility() == GONE) continue;
                measureChild(child, widthSpec, heightSpec);
                int cw = child.getMeasuredWidth(), ch = child.getMeasuredHeight();
                if (x + cw > width - getPaddingRight() && x > getPaddingLeft()) {
                    x = getPaddingLeft();
                    y += rowH + vGap;
                    rowH = 0;
                }
                x += cw + hGap;
                rowH = Math.max(rowH, ch);
            }
            int height = y + rowH + getPaddingBottom();
            if (mode == View.MeasureSpec.EXACTLY) {
                // respect parent's exact height only if larger
                int ph = View.MeasureSpec.getSize(heightSpec);
                if (View.MeasureSpec.getMode(heightSpec) == View.MeasureSpec.EXACTLY) height = ph;
            }
            setMeasuredDimension(width, height);
        }

        @Override protected void onLayout(boolean changed, int l, int t, int r, int b) {
            int width = r - l;
            int x = getPaddingLeft(), y = getPaddingTop(), rowH = 0;
            for (int i = 0; i < getChildCount(); i++) {
                View child = getChildAt(i);
                if (child.getVisibility() == GONE) continue;
                int cw = child.getMeasuredWidth(), ch = child.getMeasuredHeight();
                if (x + cw > width - getPaddingRight() && x > getPaddingLeft()) {
                    x = getPaddingLeft();
                    y += rowH + vGap;
                    rowH = 0;
                }
                child.layout(x, y, x + cw, y + ch);
                x += cw + hGap;
                rowH = Math.max(rowH, ch);
            }
        }
    }

    /** Linear params helper. */
    public static LinearLayout.LayoutParams lpLinear(int width, int height) {
        return new LinearLayout.LayoutParams(width, height);
    }

    /** Linear params helper with margins. */
    public static LinearLayout.LayoutParams lpLinear(int width, int height, int leftDp, int topDp, int rightDp, int bottomDp, Context c) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(width, height);
        lp.setMargins(dp(c, leftDp), dp(c, topDp), dp(c, rightDp), dp(c, bottomDp));
        return lp;
    }

    /** Gravity shortcut. */
    public static LinearLayout.LayoutParams withGravity(LinearLayout.LayoutParams lp, int gravity) {
        lp.gravity = gravity;
        return lp;
    }
}
