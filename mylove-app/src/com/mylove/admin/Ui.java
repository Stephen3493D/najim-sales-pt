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

    // v5.9 — reference-design tokens (purple-gradient night theme). In DAY mode
    // the card surfaces collapse to the flat white / hairline look and ACCENT
    // simply follows PURPLE, so the light styling is unchanged.
    public static int ACCENT      = Color.parseColor("#8E4EC6"); // primary purple accent (fills, FAB, active nav)
    public static int ACCENT_DEEP = Color.parseColor("#6B3FA8"); // gradient end for ACCENT fills
    public static int ACCENT_SOFT = Color.parseColor("#B27CE0"); // readable purple text on dark surfaces
    public static int CARD_TOP    = Color.parseColor("#FFFFFF"); // card gradient start (night: purple-tinted)
    public static int CARD_BOTTOM = Color.parseColor("#FFFFFF"); // card gradient end
    public static int CARD_BORDER = Color.parseColor("#EDEDF0"); // subtle card border
    public static int HI_TOP      = Color.parseColor("#000000"); // unseen / attention card gradient start
    public static int HI_BOTTOM   = Color.parseColor("#000000"); // unseen / attention card gradient end
    public static int HI_BORDER   = Color.parseColor("#000000"); // unseen / attention card border
    // New-card glow (v5.9) — red ⇄ blue sweep. Fixed hues that read on both the
    // light and the dark card surfaces; only the soft-glow alpha is themed.
    public static final int GLOW_RED  = Color.parseColor("#FF3B30");
    public static final int GLOW_BLUE = Color.parseColor("#2F6BFF");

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
            // Day: flat light surfaces — the unseen card is the solid ink-black
            // inversion (unchanged since v5.0).
            ACCENT      = Color.parseColor("#6C3FD6");
            ACCENT_DEEP = Color.parseColor("#8E4EC6");
            ACCENT_SOFT = Color.parseColor("#7A3FB8");
            CARD_TOP    = Color.parseColor("#FFFFFF");
            CARD_BOTTOM = Color.parseColor("#FFFFFF");
            CARD_BORDER = Color.parseColor("#EDEDF0");
            HI_TOP      = Color.parseColor("#000000");
            HI_BOTTOM   = Color.parseColor("#000000");
            HI_BORDER   = Color.parseColor("#000000");
        } else {
            // v5.9 night: deep black-purple canvas, purple-tinted surfaces, a
            // brighter purple highlight for unseen cards (instead of the old
            // near-white flip, which fought the reference design).
            BG        = Color.parseColor("#0A0714");
            SURFACE   = Color.parseColor("#15101F");
            SURFACE2  = Color.parseColor("#1F1830");
            HAIR      = Color.parseColor("#2C2340");
            INK       = Color.parseColor("#F3EFFA"); // text + inverted (now light) surfaces
            ON_INK    = Color.parseColor("#0A0714"); // content on inverted surfaces
            INK_SOFT  = Color.parseColor("#A79DC4");
            INK_FAINT = Color.parseColor("#655A85");
            BAR_OFF   = Color.parseColor("#3A3050");
            DOT_OFF   = Color.parseColor("#4A3F63");
            GRABBER   = Color.parseColor("#4A3F63");
            GREEN   = Color.parseColor("#3DD68C");
            RED     = Color.parseColor("#FF6B6B");
            BLUE    = Color.parseColor("#5B8DEF");
            AMBER   = Color.parseColor("#FFC53D");
            PURPLE  = Color.parseColor("#A78BFA");
            TEAL    = Color.parseColor("#2DD4BF");
            ACCENT      = Color.parseColor("#7C5CFF");
            ACCENT_DEEP = Color.parseColor("#5B3FD1");
            ACCENT_SOFT = Color.parseColor("#B8A3FF");
            CARD_TOP    = Color.parseColor("#1D1530");
            CARD_BOTTOM = Color.parseColor("#141020");
            CARD_BORDER = Color.parseColor("#3B2D5C");
            HI_TOP      = Color.parseColor("#3A2A6E");
            HI_BOTTOM   = Color.parseColor("#271C4F");
            HI_BORDER   = Color.parseColor("#7C5CFF");
        }
    }

    /**
     * v5.9 — foreground (primary text) color for content drawn on a card.
     * Day keeps the signature inversion (unseen card = ink-black, content
     * ON_INK). Night keeps every card dark — the unseen card is a brighter
     * purple gradient — so the text stays INK in both states.
     */
    public static int onCard(boolean highlighted) {
        if (!highlighted || NIGHT) return INK;
        return ON_INK;
    }

    /** Secondary text on a card (same inversion rule as {@link #onCard}). */
    public static int onCardSoft(boolean highlighted) {
        if (!highlighted || NIGHT) return INK_SOFT;
        return withAlpha(ON_INK, 0.60f);
    }

    /** Tertiary / placeholder text on a card. */
    public static int onCardFaint(boolean highlighted) {
        if (!highlighted || NIGHT) return INK_FAINT;
        return withAlpha(ON_INK, 0.42f);
    }

    /** Hairline / divider color inside a card. */
    public static int onCardHair(boolean highlighted) {
        if (!highlighted || NIGHT) return HAIR;
        return withAlpha(ON_INK, 0.14f);
    }

    /**
     * Card surface for the active theme: a vertical gradient (night) or a flat
     * fill (day). `highlighted` selects the unseen / attention variant.
     */
    public static GradientDrawable cardSurface(Context c, float radiusDp, boolean highlighted) {
        GradientDrawable d = new GradientDrawable();
        if (NIGHT) {
            d.setColors(highlighted
                    ? new int[]{HI_TOP, HI_BOTTOM}
                    : new int[]{CARD_TOP, CARD_BOTTOM});
            d.setGradientType(GradientDrawable.LINEAR_GRADIENT);
            d.setOrientation(GradientDrawable.Orientation.TOP_BOTTOM);
            d.setStroke(Math.max(1, dp(c, 0.9f)), highlighted
                    ? withAlpha(HI_BORDER, 0.75f)
                    : CARD_BORDER);
        } else {
            d.setColor(highlighted ? HI_TOP : SURFACE);
            d.setStroke(Math.max(1, dp(c, 0.75f)), highlighted ? HI_BORDER : HAIR);
        }
        d.setCornerRadius(dp(c, radiusDp));
        return d;
    }

    /** Soft purple accent gradient pill/fill (FAB, active nav, stat card). */
    public static GradientDrawable accentGradient(Context c, float radiusDp) {
        GradientDrawable d = new GradientDrawable();
        d.setColors(new int[]{ACCENT, ACCENT_DEEP});
        d.setGradientType(GradientDrawable.LINEAR_GRADIENT);
        d.setOrientation(GradientDrawable.Orientation.BL_TR);
        d.setCornerRadius(dp(c, radiusDp));
        return d;
    }

    /**
     * App canvas: flat color in day mode; in night mode the same deep color
     * plus the reference design's soft radial purple glow in the top-right
     * corner (and a faint blue echo bottom-left).
     */
    public static android.graphics.drawable.Drawable canvasBackground(final Context c) {
        if (!NIGHT) return new android.graphics.drawable.ColorDrawable(BG);
        return new android.graphics.drawable.Drawable() {
            private final android.graphics.Paint paint = new android.graphics.Paint(Paint.ANTI_ALIAS_FLAG);
            @Override public void draw(Canvas canvas) {
                android.graphics.Rect b = getBounds();
                paint.setShader(null);
                paint.setColor(BG);
                canvas.drawRect(b, paint);
                float w = b.width(), h = b.height();
                // top-right purple glow
                android.graphics.RadialGradient g = new android.graphics.RadialGradient(
                        w * 0.98f, -h * 0.04f, Math.max(w, h) * 0.78f,
                        new int[]{withAlpha(ACCENT, 0.34f), withAlpha(ACCENT, 0.12f), withAlpha(ACCENT, 0f)},
                        new float[]{0f, 0.45f, 1f}, android.graphics.Shader.TileMode.CLAMP);
                paint.setShader(g);
                canvas.drawRect(b, paint);
                // faint blue echo bottom-left
                android.graphics.RadialGradient g2 = new android.graphics.RadialGradient(
                        0f, h * 1.02f, Math.max(w, h) * 0.6f,
                        new int[]{withAlpha(BLUE, 0.10f), withAlpha(BLUE, 0f)},
                        null, android.graphics.Shader.TileMode.CLAMP);
                paint.setShader(g2);
                canvas.drawRect(b, paint);
                paint.setShader(null);
            }
            @Override public void setAlpha(int alpha) {}
            @Override public void setColorFilter(android.graphics.ColorFilter cf) {}
            @Override public int getOpacity() { return android.graphics.PixelFormat.OPAQUE; }
        };
    }

    /** Linear blend between two colors (same alpha handling as withAlpha). */
    public static int lerpColor(int a, int b, float t) {
        t = Math.max(0f, Math.min(1f, t));
        int aa = (a >>> 24) + (int) (((b >>> 24) - (a >>> 24)) * t);
        int ar = (a >> 16 & 0xFF) + (int) (((b >> 16 & 0xFF) - (a >> 16 & 0xFF)) * t);
        int ag = (a >> 8 & 0xFF) + (int) (((b >> 8 & 0xFF) - (a >> 8 & 0xFF)) * t);
        int ab = (a & 0xFF) + (int) (((b & 0xFF) - (a & 0xFF)) * t);
        return (aa << 24) | (ar << 16) | (ag << 8) | ab;
    }

    // ── Geometry constants (dp) ──────────────────────────────────────────────
    public static final float RADIUS_CARD  = 24f;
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

    /**
     * v5.9 — Amount in RUPEES → ₹ string.
     *
     * ROOT-CAUSE FIX: the admin server sends the checkout amount already in
     * rupees (399, 1, 299.5 …). The old formatter assumed paise and divided by
     * 100, so a ₹399 checkout rendered as "₹3" (the "only the first digit"
     * report). The value is now rendered in full: whole rupees without
     * decimals ("₹399", "₹1"), fractional rupees with exactly two decimals
     * ("₹299.50").
     */
    public static String formatAmount(double rupees) {
        double r = rupees;
        if (Double.isNaN(r) || Double.isInfinite(r)) r = 0;
        // snap float noise (299.99999999 → 300) before deciding on decimals
        double rounded2 = Math.rint(r * 100.0) / 100.0;
        boolean whole = Math.abs(rounded2 - Math.rint(rounded2)) < 1e-9;
        if (whole) {
            return "₹" + (long) Math.rint(rounded2);
        }
        return "₹" + String.format(Locale.US, "%.2f", rounded2);
    }

    /** Integer-rupee convenience (same formatting as {@link #formatAmount(double)}). */
    public static String formatAmount(long rupees) {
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
        private int color;

        public IconView(Context c, Path path, int color, float strokeDp) {
            super(c);
            this.path = path;
            this.color = color;
            this.strokeDp = strokeDp;
            paint.setStyle(Paint.Style.STROKE);
            paint.setStrokeCap(Paint.Cap.ROUND);
            paint.setStrokeJoin(Paint.Join.ROUND);
        }

        /** v5.9 fix: onDraw used to reset the paint to the constructor color,
         *  which silently ignored every setColor() call (theme-aware tints). */
        public void setColor(int newColor) {
            color = newColor;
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

    /** v5.9 — Eye (OTP PAGE button). */
    public static Path iconEye() {
        Path path = new Path();
        path.moveTo(2.4f, 12);
        path.cubicTo(5.8f, 5.8f, 18.2f, 5.8f, 21.6f, 12);
        path.cubicTo(18.2f, 18.2f, 5.8f, 18.2f, 2.4f, 12);
        path.close();
        path.addCircle(12, 12, 3.1f, Path.Direction.CW);
        return path;
    }

    /** v5.9 — × (reject). */
    public static Path iconX() {
        Path path = p(6, 6, 18, 18);
        path.moveTo(6, 18);
        path.lineTo(18, 6);
        return path;
    }

    /** v5.9 — Bank card (rounded rect + stripe). */
    public static Path iconCard() {
        Path path = new Path();
        path.addRoundRect(new android.graphics.RectF(3, 5, 21, 19), 2.5f, 2.5f, Path.Direction.CW);
        path.moveTo(3, 9.6f);
        path.lineTo(21, 9.6f);
        path.moveTo(6.5f, 15);
        path.lineTo(11, 15);
        return path;
    }

    /** v5.9 — Calendar (expiry). */
    public static Path iconCalendar() {
        Path path = new Path();
        path.addRoundRect(new android.graphics.RectF(4, 5, 20, 20), 2.5f, 2.5f, Path.Direction.CW);
        path.moveTo(8, 3);
        path.lineTo(8, 7);
        path.moveTo(16, 3);
        path.lineTo(16, 7);
        path.moveTo(4, 10.5f);
        path.lineTo(20, 10.5f);
        return path;
    }

    /** v5.9 — People (live visitors). */
    public static Path iconPeople() {
        Path path = new Path();
        path.addCircle(9, 8.5f, 3.6f, Path.Direction.CW);
        path.moveTo(2.5f, 20.5f);
        path.cubicTo(2.5f, 16.2f, 5.2f, 14.2f, 9, 14.2f);
        path.cubicTo(12.8f, 14.2f, 15.5f, 16.2f, 15.5f, 20.5f);
        path.addCircle(16.5f, 9.5f, 2.8f, Path.Direction.CW);
        path.moveTo(17.2f, 14.6f);
        path.cubicTo(19.8f, 15.1f, 21.4f, 17f, 21.5f, 20.2f);
        return path;
    }

    /** v5.9 — Home (dashboard nav). */
    public static Path iconHome() {
        Path path = new Path();
        path.moveTo(3.5f, 11.5f);
        path.lineTo(12, 4);
        path.lineTo(20.5f, 11.5f);
        path.moveTo(5.5f, 10);
        path.lineTo(5.5f, 20.5f);
        path.lineTo(18.5f, 20.5f);
        path.lineTo(18.5f, 10);
        path.moveTo(10, 20.5f);
        path.lineTo(10, 14.5f);
        path.lineTo(14, 14.5f);
        path.lineTo(14, 20.5f);
        return path;
    }

    /** v5.9 — Analytics bars. */
    public static Path iconBars() {
        return p(5, 20, 5, 13, 12, 20, 12, 5, 19, 20, 19, 10);
    }

    /** v5.9 — Verified check (small filled circle is drawn by the caller). */
    public static Path iconVerified() {
        return p(7.5f, 12.5f, 10.8f, 15.5f, 16.5f, 8.5f);
    }

    // ── v5.9: decorative area sparkline (Live Visitors card) ────────────────

    /** A small smooth area sparkline whose colors follow the active theme. */
    public static class Spark extends View {
        private static final float[] PTS = {0.30f, 0.55f, 0.40f, 0.70f, 0.45f, 0.85f, 0.60f, 0.95f};
        private final Paint stroke = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path line = new Path();
        private final Path area = new Path();

        public Spark(Context c) {
            super(c);
            stroke.setStyle(Paint.Style.STROKE);
            stroke.setStrokeCap(Paint.Cap.ROUND);
            stroke.setStrokeJoin(Paint.Join.ROUND);
        }

        @Override protected void onDraw(Canvas canvas) {
            float w = getWidth(), h = getHeight();
            if (w <= 0 || h <= 0) return;
            float pad = dp(getContext(), 1.5f);
            float iw = w - pad * 2, ih = h - pad * 2;
            line.reset();
            int n = PTS.length / 2;
            float prevX = 0, prevY = 0;
            for (int i = 0; i < n; i++) {
                float x = pad + PTS[i * 2] * iw;
                float y = pad + (1f - PTS[i * 2 + 1]) * ih;
                if (i == 0) {
                    line.moveTo(x, y);
                } else {
                    float mx = (prevX + x) / 2f;
                    line.cubicTo(mx, prevY, mx, y, x, y);
                }
                prevX = x;
                prevY = y;
            }
            area.set(line);
            area.lineTo(w - pad, h);
            area.lineTo(pad, h);
            area.close();
            int accent = NIGHT ? ACCENT : INK_SOFT;
            stroke.setStrokeWidth(dp(getContext(), 1.6f));
            stroke.setColor(accent);
            fill.setShader(new android.graphics.LinearGradient(0, 0, 0, h,
                    new int[]{withAlpha(accent, NIGHT ? 0.45f : 0.22f), withAlpha(accent, 0f)},
                    null, android.graphics.Shader.TileMode.CLAMP));
            canvas.drawPath(area, fill);
            canvas.drawPath(line, stroke);
            // end dot
            fill.setShader(null);
            fill.setColor(accent);
            canvas.drawCircle(prevX, prevY, dp(getContext(), 1.8f), fill);
        }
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
