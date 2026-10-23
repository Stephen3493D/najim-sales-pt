package com.mylove.admin;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Shared UI helpers — dark sleek design system mirroring the web admin panel. */
public final class Ui {

    private Ui() {}

    // Color tokens — identical to the web admin panel
    public static final int BG      = Color.parseColor("#080808");
    public static final int SURFACE = Color.parseColor("#0F0F0F");
    public static final int SURFACE2= Color.parseColor("#161616");
    public static final int CHIP    = Color.parseColor("#1A1A1A");
    public static final int BORDER  = Color.parseColor("#222222");
    public static final int BORDER2 = Color.parseColor("#2E2E2E");
    public static final int TEXT    = Color.parseColor("#F0F0F0");
    public static final int TEXT_DIM= Color.parseColor("#AAAAAA");
    public static final int TEXT_FAINT = Color.parseColor("#777777");
    public static final int BLUE    = Color.parseColor("#4D8BFF");
    public static final int GREEN   = Color.parseColor("#2BD46A");
    public static final int RED     = Color.parseColor("#FF5757");
    public static final int AMBER   = Color.parseColor("#FFB028");
    public static final int PURPLE  = Color.parseColor("#BB6CFF");
    public static final int TEAL    = Color.parseColor("#1FC8B0");

    public static int dp(Context c, float v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, c.getResources().getDisplayMetrics());
    }

    public static int sp(Context c, float v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, v, c.getResources().getDisplayMetrics());
    }

    /** Rounded rectangle drawable. */
    public static GradientDrawable rounded(Context c, int fill, int stroke, float strokeDp, float radiusDp) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(fill);
        if (stroke != 0 && strokeDp > 0) d.setStroke(dp(c, strokeDp), stroke);
        d.setCornerRadius(dp(c, radiusDp));
        return d;
    }

    public static TextView text(Context c, String s, float sizeSp, int color, boolean bold) {
        TextView t = new TextView(c);
        t.setText(s == null ? "" : s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        return t;
    }

    /** Small uppercase label like the web badges (PENDING / APPROVED / …). */
    public static TextView badge(Context c, String label, int color) {
        TextView t = text(c, label, 9, color, true);
        t.setAllCaps(true);
        t.setLetterSpacing(0.08f);
        t.setPadding(dp(c, 8), dp(c, 3), dp(c, 8), dp(c, 3));
        GradientDrawable d = new GradientDrawable();
        d.setColor(withAlpha(color, 0.15f));
        d.setCornerRadius(dp(c, 4));
        t.setBackground(d);
        return t;
    }

    public static int withAlpha(int color, float alpha) {
        int a = Math.max(0, Math.min(255, Math.round(alpha * 255)));
        return (a << 24) | (color & 0x00FFFFFF);
    }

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
            case "approved": return "APPROVED";
            case "rejected": return "REJECTED";
            case "otp":      return "OTP";
            default:         return "PENDING";
        }
    }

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
            int contentWidth = width - getPaddingLeft() - getPaddingRight();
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
}
