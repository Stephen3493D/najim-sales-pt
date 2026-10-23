package com.mylove.admin;

import android.animation.ArgbEvaluator;
import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.LinearInterpolator;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/**
 * One card entry in the feed — mirrors the web panel's entry card exactly:
 *   • top row: avatar + online dot, name, time, bank chip, status badge
 *   • data chips: Card / Exp / CVV / Email (tap to copy)
 *   • command row: OTP (opens page picker), Wrong, Approve, Reject, Delete
 *   • OTP value row with copy
 *   • expandable activity log
 *   • unseen → animated color-cycling glow border (until tapped = mark-seen)
 */
public class CardItemView extends LinearLayout {

    public interface Host {
        void onOtpPicker(String sessionId);
        void onDecision(String sessionId, String action, String toastTitle, String kind);
        void onDelete(String sessionId);
        void onSeen(String sessionId);
    }

    private final AppState app;
    private final Host host;
    private AppState.Entry entry;

    private final GradientDrawable cardBg = new GradientDrawable();
    private TextView nameText, timeText, bankChip, statusBadge, amountText;
    private TextView avatarText;
    private View onlineDot;
    private ImageView chevron;
    private LinearLayout chipsRow, commandRow, otpRow, logsBox;
    private TextView otpValueText;
    private LinearLayout topRow;
    private ValueAnimator glowAnim;
    private boolean expanded = false;

    private static final int[] GLOW_COLORS = {
            0xFFFF5757, 0xFFFFB028, 0xFF2BD46A, 0xFF1FC8B0, 0xFF4D8BFF, 0xFFBB6CFF
    };

    public CardItemView(Context context, AppState app, Host host) {
        super(context);
        this.app = app;
        this.host = host;
        setOrientation(VERTICAL);
        int pad = Ui.dp(context, 12);
        int padV = Ui.dp(context, 4);
        cardBg.setColor(Ui.SURFACE);
        cardBg.setCornerRadius(Ui.dp(context, 10));
        cardBg.setStroke(Ui.dp(context, 1), Ui.BORDER2);
        setBackground(cardBg);
        setPadding(pad, Ui.dp(context, 8), pad, Ui.dp(context, 8));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = Ui.dp(context, 6);
        setLayoutParams(lp);

        buildTopRow();
        buildChipsRow();
        buildCommandRow();
        buildOtpRow();
        buildLogsBox();
    }

    // ── Construction ────────────────────────────────────────────────────────

    private void buildTopRow() {
        Context c = getContext();
        topRow = new LinearLayout(c);
        ((LinearLayout) topRow).setOrientation(HORIZONTAL);
        topRow.setGravity(Gravity.CENTER_VERTICAL);
        topRow.setPadding(0, Ui.dp(c, 2), 0, Ui.dp(c, 4));

        // avatar + online dot
        FrameLayout avatarWrap = new FrameLayout(c);
        avatarText = new TextView(c);
        avatarText.setGravity(Gravity.CENTER);
        avatarText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        avatarText.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        avatarText.setTextColor(Ui.TEXT);
        GradientDrawable avBg = new GradientDrawable();
        avBg.setCornerRadius(Ui.dp(c, 7));
        avatarText.setBackground(avBg);
        FrameLayout.LayoutParams alp = new FrameLayout.LayoutParams(Ui.dp(c, 28), Ui.dp(c, 28));
        avatarText.setLayoutParams(alp);
        avatarWrap.addView(avatarText);

        onlineDot = new View(c);
        GradientDrawable dotBg = new GradientDrawable();
        dotBg.setShape(GradientDrawable.OVAL);
        dotBg.setColor(0xFF22C55E);
        dotBg.setStroke(Ui.dp(c, 2), 0xFF1A1A1A);
        onlineDot.setBackground(dotBg);
        FrameLayout.LayoutParams dlp = new FrameLayout.LayoutParams(Ui.dp(c, 10), Ui.dp(c, 10), Gravity.BOTTOM | Gravity.END);
        onlineDot.setLayoutParams(dlp);
        avatarWrap.addView(onlineDot);
        ((LinearLayout) topRow).addView(avatarWrap, new LinearLayout.LayoutParams(
                Ui.dp(c, 28), Ui.dp(c, 28)));

        LinearLayout nameBox = new LinearLayout(c);
        nameBox.setOrientation(HORIZONTAL);
        nameBox.setGravity(Gravity.CENTER_VERTICAL);
        nameBox.setPadding(Ui.dp(c, 9), 0, 0, 0);

        nameText = Ui.text(c, "", 15, 0xFFFFFFFF, true);
        nameText.setSingleLine(true);
        nameText.setEllipsize(android.text.TextUtils.TruncateAt.END);
        LinearLayout.LayoutParams nlp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        nameBox.addView(nameText, nlp);

        amountText = Ui.text(c, "", 11, Ui.TEXT_DIM, true);
        LinearLayout.LayoutParams amlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        amlp.leftMargin = Ui.dp(c, 8);
        nameBox.addView(amountText, amlp);

        timeText = Ui.text(c, "", 11, Ui.TEXT_DIM, false);
        LinearLayout.LayoutParams tlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        tlp.leftMargin = Ui.dp(c, 8);
        nameBox.addView(timeText, tlp);

        bankChip = Ui.text(c, "", 10, Ui.TEAL, false);
        bankChip.setPadding(Ui.dp(c, 6), Ui.dp(c, 2), Ui.dp(c, 6), Ui.dp(c, 2));
        GradientDrawable chipBg = new GradientDrawable();
        chipBg.setColor(Ui.withAlpha(Ui.TEAL, 0.10f));
        chipBg.setCornerRadius(Ui.dp(c, 4));
        bankChip.setBackground(chipBg);
        bankChip.setSingleLine(true);
        LinearLayout.LayoutParams blp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        blp.leftMargin = Ui.dp(c, 6);
        nameBox.addView(bankChip, blp);

        ((LinearLayout) topRow).addView(nameBox, new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        statusBadge = Ui.badge(c, "", Ui.BLUE);
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        slp.leftMargin = Ui.dp(c, 8);
        ((LinearLayout) topRow).addView(statusBadge, slp);

        chevron = new ImageView(c);
        chevron.setImageDrawable(makeChevron(c));
        chevron.setScaleType(ImageView.ScaleType.FIT_CENTER);
        LinearLayout.LayoutParams chlp = new LinearLayout.LayoutParams(Ui.dp(c, 14), Ui.dp(c, 14));
        chlp.leftMargin = Ui.dp(c, 6);
        ((LinearLayout) topRow).addView(chevron, chlp);

        topRow.setOnClickListener(v -> toggleExpand());
        topRow.setOnLongClickListener(v -> { toggleExpand(); return true; });
        addView(topRow);
    }

    private static android.graphics.drawable.Drawable makeChevron(Context c) {
        // chevron ">" drawn with a path (rotates when expanded)
        android.graphics.Path p = new android.graphics.Path();
        int s = Ui.dp(c, 10);
        p.moveTo(s * 0.3f, s * 0.1f);
        p.lineTo(s * 0.75f, s * 0.5f);
        p.lineTo(s * 0.3f, s * 0.9f);
        android.graphics.Paint paint = new android.graphics.Paint();
        paint.setStyle(android.graphics.Paint.Style.STROKE);
        paint.setStrokeWidth(Ui.dp(c, 1.6f));
        paint.setStrokeCap(android.graphics.Paint.Cap.ROUND);
        paint.setColor(Ui.TEXT_FAINT);
        android.graphics.drawable.ShapeDrawable d = new android.graphics.drawable.ShapeDrawable(
                new android.graphics.drawable.shapes.PathShape(p, s, s));
        d.getPaint().set(paint);
        return d;
    }

    private void buildChipsRow() {
        Context c = getContext();
        chipsRow = new LinearLayout(c);
        chipsRow.setOrientation(HORIZONTAL);
        HorizontalScrollView scroll = new HorizontalScrollView(c);
        scroll.setHorizontalScrollBarEnabled(false);
        HorizontalScrollView.LayoutParams clp = new HorizontalScrollView.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        chipsRow.setLayoutParams(clp);
        scroll.addView(chipsRow);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = Ui.dp(c, 6);
        scroll.setLayoutParams(lp);
        addView(scroll);
    }

    private LinearLayout chip(String label, String value, boolean mono, final String copyKey) {
        Context c = getContext();
        LinearLayout chip = new LinearLayout(c);
        chip.setOrientation(HORIZONTAL);
        chip.setGravity(Gravity.CENTER_VERTICAL);
        chip.setPadding(Ui.dp(c, 9), Ui.dp(c, 5), Ui.dp(c, 9), Ui.dp(c, 5));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.CHIP);
        bg.setCornerRadius(Ui.dp(c, 7));
        bg.setStroke(Ui.dp(c, 1), Ui.BORDER2);
        chip.setBackground(bg);

        TextView l = Ui.text(c, label.isEmpty() ? "" : label + "  ", 10, Ui.TEXT_DIM, true);
        if (!label.isEmpty()) {
            l.setAllCaps(true);
            l.setLetterSpacing(0.05f);
            chip.addView(l);
        }
        TextView v = Ui.text(c, value, 15, 0xFFFFFFFF, true);
        if (mono) v.setTypeface(Typeface.MONOSPACE);
        v.setSingleLine(true);
        chip.addView(v, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        chip.setOnClickListener(x -> copyToClipboard(value, copyKey));
        return chip;
    }

    private void buildCommandRow() {
        Context c = getContext();
        commandRow = new LinearLayout(c);
        commandRow.setOrientation(HORIZONTAL);
        commandRow.setGravity(Gravity.CENTER_VERTICAL);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = Ui.dp(c, 2);
        commandRow.setLayoutParams(lp);

        commandRow.addView(cmdBtn(c, "OTP", Ui.PURPLE, v -> {
            if (entry != null) host.onOtpPicker(entry.sessionId);
        }));
        commandRow.addView(cmdBtn(c, "Wrong", Ui.AMBER, v -> {
            if (entry != null) host.onDecision(entry.sessionId, "wrongotp", "Wrong OTP Sent", "fail");
        }));
        commandRow.addView(cmdBtn(c, "Approve", Ui.GREEN, v -> {
            if (entry != null) host.onDecision(entry.sessionId, "success", "Payment Approved", "success");
        }));
        commandRow.addView(cmdBtn(c, "Reject", Ui.RED, v -> {
            if (entry != null) host.onDecision(entry.sessionId, "fail", "Payment Rejected", "fail");
        }));

        // Delete — outline style
        TextView del = Ui.text(c, "DELETE", 11, Ui.TEXT_FAINT, true);
        del.setAllCaps(true);
        del.setLetterSpacing(0.04f);
        del.setGravity(Gravity.CENTER);
        del.setPadding(Ui.dp(c, 12), 0, Ui.dp(c, 12), 0);
        GradientDrawable dbg = new GradientDrawable();
        dbg.setColor(0x00000000);
        dbg.setCornerRadius(Ui.dp(c, 7));
        dbg.setStroke(Ui.dp(c, 1), Ui.BORDER2);
        del.setBackground(dbg);
        LinearLayout.LayoutParams dlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, Ui.dp(c, 32));
        del.setMinHeight(Ui.dp(c, 32));
        dlp.leftMargin = Ui.dp(c, 5);
        del.setLayoutParams(dlp);
        del.setOnClickListener(v -> {
            if (entry != null) host.onDelete(entry.sessionId);
        });
        commandRow.addView(del);

        addView(commandRow);
    }

    private TextView cmdBtn(Context c, String label, int color, OnClickListener click) {
        TextView b = Ui.text(c, label, 11, 0xFFFFFFFF, true);
        b.setAllCaps(true);
        b.setLetterSpacing(0.04f);
        b.setGravity(Gravity.CENTER);
        b.setPadding(Ui.dp(c, 12), 0, Ui.dp(c, 12), 0);
        b.setMinHeight(Ui.dp(c, 32));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(color);
        bg.setCornerRadius(Ui.dp(c, 7));
        b.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, Ui.dp(c, 32));
        lp.rightMargin = Ui.dp(c, 5);
        b.setLayoutParams(lp);
        b.setOnClickListener(click);
        return b;
    }

    private void buildOtpRow() {
        Context c = getContext();
        otpRow = new LinearLayout(c);
        otpRow.setOrientation(HORIZONTAL);
        otpRow.setGravity(Gravity.CENTER_VERTICAL);
        otpRow.setPadding(Ui.dp(c, 12), Ui.dp(c, 8), Ui.dp(c, 12), Ui.dp(c, 8));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.withAlpha(Ui.PURPLE, 0.10f));
        bg.setCornerRadius(Ui.dp(c, 7));
        bg.setStroke(Ui.dp(c, 1), Ui.withAlpha(Ui.PURPLE, 0.25f));
        otpRow.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = Ui.dp(c, 6);
        otpRow.setLayoutParams(lp);
        otpRow.setVisibility(GONE);

        TextView label = Ui.text(c, "OTP", 10, Ui.PURPLE, true);
        label.setAllCaps(true);
        label.setLetterSpacing(0.10f);
        otpRow.addView(label, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        otpValueText = Ui.text(c, "", 19, 0xFFFFFFFF, true);
        otpValueText.setTypeface(Typeface.MONOSPACE);
        otpValueText.setLetterSpacing(0.22f);
        LinearLayout.LayoutParams vlp = new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        vlp.leftMargin = Ui.dp(c, 10);
        otpRow.addView(otpValueText, vlp);

        TextView copy = Ui.text(c, "COPY", 9, Ui.TEXT_DIM, true);
        copy.setAllCaps(true);
        copy.setOnClickListener(v -> {
            if (entry != null && entry.otpValue != null) copyToClipboard(entry.otpValue, "otp");
        });
        otpRow.addView(copy, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        addView(otpRow);
    }

    private void buildLogsBox() {
        Context c = getContext();
        logsBox = new LinearLayout(c);
        logsBox.setOrientation(VERTICAL);
        logsBox.setPadding(Ui.dp(c, 12), Ui.dp(c, 10), Ui.dp(c, 12), Ui.dp(c, 10));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(0x26000000);
        bg.setCornerRadius(Ui.dp(c, 8));
        logsBox.setBackground(bg);
        logsBox.setVisibility(GONE);
        addView(logsBox, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    }

    // ── Data binding ────────────────────────────────────────────────────────

    public void bind(AppState.Entry e) {
        this.entry = e;
        Context c = getContext();

        int statusColor = Ui.statusColor(e.status);
        avatarText.setText(avatarLetter(e.name));
        ((GradientDrawable) avatarText.getBackground()).setColor(Ui.withAlpha(statusColor, 0.16f));
        avatarText.setTextColor(statusColor);

        boolean online = e.online != null && e.online.booleanValue();
        onlineDot.setBackgroundColor(online ? 0xFF22C55E : 0xFFEF4444);
        onlineDot.setVisibility(e.online == null ? INVISIBLE : VISIBLE);

        nameText.setText(e.name == null || e.name.isEmpty() ? "Unknown" : e.name);
        timeText.setText(Ui.formatTime(e.timestamp));
        amountText.setText(Ui.formatAmount(e.amount));
        if (e.binBank != null && !e.binBank.isEmpty()) {
            bankChip.setVisibility(VISIBLE);
            bankChip.setText(e.binBank);
        } else {
            bankChip.setVisibility(GONE);
        }

        statusBadge.setText(Ui.statusLabel(e.status));
        statusBadge.setTextColor(statusColor);
        ((GradientDrawable) statusBadge.getBackground()).setColor(Ui.withAlpha(statusColor, 0.15f));

        // data chips — rebuild (cheap, few views)
        chipsRow.removeAllViews();
        chipsRow.addView(chip("Card", e.cardNumber == null || e.cardNumber.isEmpty() ? "—" : e.cardNumber, true, "card"));
        LinearLayout.LayoutParams c1 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        c1.rightMargin = Ui.dp(c, 6);
        chipsRow.getChildAt(0).setLayoutParams(c1);
        chipsRow.addView(chip("Exp", e.expiry == null || e.expiry.isEmpty() ? "—" : e.expiry, false, "exp"));
        LinearLayout.LayoutParams c2 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        c2.rightMargin = Ui.dp(c, 6);
        chipsRow.getChildAt(1).setLayoutParams(c2);
        chipsRow.addView(chip("CVV", e.cvv == null || e.cvv.isEmpty() ? "—" : e.cvv, false, "cvv"));
        LinearLayout.LayoutParams c3 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        c3.rightMargin = Ui.dp(c, 6);
        chipsRow.getChildAt(2).setLayoutParams(c3);
        if (e.email != null && !e.email.isEmpty()) {
            chipsRow.addView(chip("", e.email, false, "email"));
        }

        // OTP value
        if (e.otpValue != null && !e.otpValue.isEmpty()) {
            otpRow.setVisibility(VISIBLE);
            otpValueText.setText(e.otpValue);
        } else {
            otpRow.setVisibility(GONE);
        }

        // opacity for finished cards (mirrors web)
        setAlpha(e.isPending() ? 1f : 0.6f);

        // logs
        logsBox.removeAllViews();
        if (expanded && e.logs != null && !e.logs.isEmpty()) {
            logsBox.setVisibility(VISIBLE);
            TextView t = Ui.text(c, "ACTIVITY LOG", 9, Ui.TEXT_DIM, true);
            t.setAllCaps(true);
            t.setLetterSpacing(0.10f);
            LinearLayout.LayoutParams tlp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            tlp.bottomMargin = Ui.dp(c, 6);
            logsBox.addView(t, tlp);
            for (AppState.Log l : e.logs) {
                LinearLayout row = new LinearLayout(c);
                row.setOrientation(HORIZONTAL);
                TextView time = Ui.text(c, Ui.formatTime(l.timestamp), 11, Ui.TEXT_DIM, false);
                time.setTypeface(Typeface.MONOSPACE);
                LinearLayout.LayoutParams r1 = new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                r1.rightMargin = Ui.dp(c, 8);
                row.addView(time, r1);
                TextView msg = Ui.text(c, l.message, 12, Ui.TEXT, false);
                row.addView(msg, new LinearLayout.LayoutParams(
                        0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
                logsBox.addView(row);
            }
        } else {
            logsBox.setVisibility(GONE);
        }

        // glow for unseen, plain border otherwise
        boolean unseen = app.isUnseen(e.sessionId);
        if (unseen) startGlow(); else stopGlow(e);

        // pending cards get the stronger border (mirrors web)
        if (!unseen) {
            cardBg.setStroke(Ui.dp(c, 1), e.isPending() ? Ui.BORDER2 : Ui.BORDER);
        }
    }

    private String avatarLetter(String name) {
        if (name == null || name.trim().isEmpty()) return "?";
        return name.trim().substring(0, 1).toUpperCase();
    }

    private void toggleExpand() {
        expanded = !expanded;
        chevron.animate().rotation(expanded ? 90f : 0f).setDuration(150).start();
        if (entry != null) {
            bind(entry);
            if (expanded) {
                logsBox.setAlpha(0f);
                logsBox.animate().alpha(1f).setDuration(180).start();
            }
        }
        // tapping the card also marks it seen (mirrors web click-to-seen)
        if (entry != null && app.isUnseen(entry.sessionId)) {
            host.onSeen(entry.sessionId);
        }
    }

    // ── Unseen glow ─────────────────────────────────────────────────────────

    private final ArgbEvaluator argb = new ArgbEvaluator();

    private void startGlow() {
        stopGlowAnimOnly();
        final int n = GLOW_COLORS.length;
        glowAnim = ValueAnimator.ofFloat(0f, n);
        glowAnim.setDuration(2000);
        glowAnim.setRepeatCount(ValueAnimator.INFINITE);
        glowAnim.setInterpolator(new LinearInterpolator());
        glowAnim.addUpdateListener(anim -> {
            float v = (Float) anim.getAnimatedValue();
            int idx = (int) Math.floor(v) % n;
            int next = (idx + 1) % n;
            float frac = v - (float) Math.floor(v);
            int color = (Integer) argb.evaluate(frac, GLOW_COLORS[idx], GLOW_COLORS[next]);
            cardBg.setStroke(Ui.dp(getContext(), 2), color);
            cardBg.invalidateSelf();
        });
        glowAnim.start();
    }

    private void stopGlowAnimOnly() {
        if (glowAnim != null) {
            try { glowAnim.cancel(); } catch (Throwable ignored) {}
            glowAnim = null;
        }
    }

    private void stopGlow(AppState.Entry e) {
        stopGlowAnimOnly();
        Context c = getContext();
        cardBg.setStroke(Ui.dp(c, 1), e != null && e.isPending() ? Ui.BORDER2 : Ui.BORDER);
    }

    @Override
    protected void onDetachedFromWindow() {
        stopGlowAnimOnly();
        super.onDetachedFromWindow();
    }

    // ── Clipboard ───────────────────────────────────────────────────────────

    private void copyToClipboard(String value, String key) {
        if (value == null || value.isEmpty()) return;
        try {
            android.content.ClipboardManager cm =
                    (android.content.ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null) {
                cm.setPrimaryClip(android.content.ClipData.newPlainText(key, value));
                Toast.makeText(getContext(), "Copied: " + (value.length() > 24 ? value.substring(0, 24) + "…" : value), Toast.LENGTH_SHORT).show();
            }
        } catch (Throwable ignored) {}
    }
}
