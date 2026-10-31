package com.mylove.admin;

import android.content.Context;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/**
 * One card entry in the feed — v5.0 "World-Time" premium design.
 *
 * Design language:
 *  - Pure white cards (22dp radius, hairline stroke) floating on the light
 *    grey canvas; 18dp padding on an 8dp rhythm grid.
 *  - SIGNATURE MOVE: unseen / attention cards flip to solid ink-black
 *    ("dark mode within light mode") — the exact inverted-card pattern from
 *    the reference design. Seen → white.
 *  - Editorial typography: 16sp medium names, tracked uppercase micro-labels,
 *    monospace card digits.
 *  - Data "spec sheet" well (inset grey, 16dp radius, hairline dividers) with
 *    tap-to-copy on every value.
 *  - OTP value bar is ALWAYS the inverted black element — white mono digits,
 *    tracked, with a white COPY capsule.
 *  - Capsule command buttons: OTP filled ink, others outline with
 *    functional micro-accent text, DELETE ghost.
 *  - Full haptic vocabulary on every interaction + press-scale feedback.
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

    // v5.7: direct references to every GradientDrawable we later mutate.
    // ROOT-CAUSE FIX for the ClassCastException crash: bind() used to cast
    // view.getBackground() to GradientDrawable, but View.setBackgroundColor()
    // REPLACES the background with a plain ColorDrawable — so the second
    // bind() (card tap, feed update, mark-seen) always crashed. We now keep
    // the drawable references and mutate them via setColor(), never
    // setBackgroundColor().
    private final GradientDrawable avatarBg = new GradientDrawable();
    private final GradientDrawable dotBg = new GradientDrawable();
    private final GradientDrawable pillBg = new GradientDrawable();
    private final GradientDrawable logsBg = new GradientDrawable();

    private FrameLayout avatarWrap;
    private TextView avatarText;
    private View onlineDot;
    private TextView nameText, subLine, amountText;
    private TextView statusPill;
    private Ui.IconView chevron;
    private LinearLayout dataWell, commandRow, otpRow, logsBox;
    private TextView otpValueText;
    private LinearLayout topRow;
    private boolean expanded = false;
    private boolean inverted = false; // unseen → ink-black card

    /**
     * v5.7 self-healing background accessor: returns the view's background as a
     * GradientDrawable. If it was replaced by something else (ColorDrawable,
     * ripple wrapper, null, …) the known drawable is restored first. This makes
     * it IMPOSSIBLE for any future code path to crash bind() again.
     */
    private GradientDrawable bgOf(View v, GradientDrawable fb) {
        try {
            android.graphics.drawable.Drawable d = v.getBackground();
            if (d instanceof GradientDrawable) return (GradientDrawable) d;
        } catch (Throwable ignored) {}
        try { v.setBackground(fb); } catch (Throwable ignored) {}
        return fb;
    }

    public CardItemView(Context context, AppState app, Host host) {
        super(context);
        this.app = app;
        this.host = host;
        setOrientation(VERTICAL);
        int padH = Ui.dp(context, 16);
        cardBg.setColor(Ui.SURFACE);
        cardBg.setCornerRadius(Ui.dp(context, Ui.RADIUS_CARD));
        cardBg.setStroke(Math.max(1, Ui.dp(context, 0.75f)), Ui.HAIR);
        setBackground(cardBg);
        setPadding(padH, Ui.dp(context, 14), padH, Ui.dp(context, 16));
        setClipToPadding(false);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = Ui.dp(context, 12);
        setLayoutParams(lp);

        buildTopRow();
        buildDataWell();
        buildCommandRow();
        buildOtpRow();
        buildLogsBox();
    }

    // ── Construction ────────────────────────────────────────────────────────

    private void buildTopRow() {
        Context c = getContext();
        topRow = new LinearLayout(c);
        topRow.setOrientation(HORIZONTAL);
        topRow.setGravity(Gravity.CENTER_VERTICAL);

        // avatar + online dot
        avatarWrap = new FrameLayout(c);
        avatarText = new TextView(c);
        avatarText.setGravity(Gravity.CENTER);
        avatarText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        avatarText.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        avatarBg.setShape(GradientDrawable.OVAL);
        avatarText.setBackground(avatarBg);
        FrameLayout.LayoutParams alp = new FrameLayout.LayoutParams(Ui.dp(c, 38), Ui.dp(c, 38));
        avatarText.setLayoutParams(alp);
        avatarWrap.addView(avatarText);

        onlineDot = new View(c);
        dotBg.setShape(GradientDrawable.OVAL);
        dotBg.setColor(0xFF22C55E);
        onlineDot.setBackground(dotBg);
        FrameLayout.LayoutParams dlp = new FrameLayout.LayoutParams(Ui.dp(c, 11), Ui.dp(c, 11), Gravity.BOTTOM | Gravity.END);
        onlineDot.setLayoutParams(dlp);
        avatarWrap.addView(onlineDot);
        topRow.addView(avatarWrap, new LinearLayout.LayoutParams(
                Ui.dp(c, 38), Ui.dp(c, 38)));

        // name + sub-line (bank · time)
        LinearLayout nameBox = new LinearLayout(c);
        nameBox.setOrientation(VERTICAL);
        nameBox.setPadding(Ui.dp(c, 12), 0, 0, 0);

        nameText = Ui.text(c, "", 16, Ui.INK, true);
        nameText.setSingleLine(true);
        nameText.setEllipsize(android.text.TextUtils.TruncateAt.END);
        nameBox.addView(nameText, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        subLine = Ui.text(c, "", 11, Ui.INK_SOFT, false);
        subLine.setSingleLine(true);
        subLine.setEllipsize(android.text.TextUtils.TruncateAt.MIDDLE);
        nameBox.addView(subLine, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        topRow.addView(nameBox, new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        // amount + status pill block
        LinearLayout rightBox = new LinearLayout(c);
        rightBox.setOrientation(VERTICAL);
        rightBox.setGravity(Gravity.END);

        amountText = Ui.display(c, "", 17, Ui.INK);
        rightBox.addView(amountText, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        statusPill = Ui.text(c, "", 9, Ui.ON_INK, true);
        statusPill.setAllCaps(true);
        statusPill.setLetterSpacing(0.10f);
        statusPill.setGravity(Gravity.CENTER);
        statusPill.setPadding(Ui.dp(c, 10), Ui.dp(c, 4), Ui.dp(c, 10), Ui.dp(c, 4));
        pillBg.setColor(Ui.INK);
        pillBg.setCornerRadius(Ui.dp(c, 11));
        statusPill.setBackground(pillBg);
        LinearLayout.LayoutParams spl = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        spl.topMargin = Ui.dp(c, 5);
        rightBox.addView(statusPill, spl);

        topRow.addView(rightBox, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        chevron = new Ui.IconView(c, Ui.iconChevron(), Ui.INK_FAINT, 2f);
        LinearLayout.LayoutParams chlp = new LinearLayout.LayoutParams(Ui.dp(c, 16), Ui.dp(c, 16));
        chlp.leftMargin = Ui.dp(c, 6);
        chevron.setLayoutParams(chlp);
        topRow.addView(chevron);

        topRow.setOnClickListener(v -> toggleExpand());
        topRow.setOnLongClickListener(v -> { toggleExpand(); return true; });
        Ui.press(topRow);
        addView(topRow);
    }

    /** Inset "spec sheet" well: card number row + EXP/CVV/EMAIL row. */
    private void buildDataWell() {
        Context c = getContext();
        dataWell = new LinearLayout(c);
        dataWell.setOrientation(VERTICAL);
        dataWell.setPadding(Ui.dp(c, 14), Ui.dp(c, 11), Ui.dp(c, 14), Ui.dp(c, 11));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.topMargin = Ui.dp(c, 13);
        lp.bottomMargin = Ui.dp(c, 11);
        dataWell.setLayoutParams(lp);
        addView(dataWell);
    }

    private void rebuildDataWell(AppState.Entry e) {
        Context c = getContext();
        dataWell.removeAllViews();
        GradientDrawable wellBg = new GradientDrawable();
        wellBg.setColor(inverted ? Ui.withAlpha(Ui.ON_INK, 0.09f) : Ui.SURFACE2);
        wellBg.setCornerRadius(Ui.dp(c, Ui.RADIUS_INNER));
        dataWell.setBackground(wellBg);

        int labelColor = inverted ? Ui.withAlpha(Ui.ON_INK, 0.55f) : Ui.INK_SOFT;
        int valueColor = inverted ? Ui.ON_INK : Ui.INK;

        // Row 1 — card number (mono) + copy affordance
        LinearLayout cardLine = new LinearLayout(c);
        cardLine.setOrientation(HORIZONTAL);
        cardLine.setGravity(Gravity.CENTER_VERTICAL);

        TextView cardLabel = Ui.caps(c, "Card", 9, labelColor);
        cardLine.addView(cardLabel, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        TextView cardVal = Ui.mono(c, e.cardNumber == null || e.cardNumber.isEmpty() ? "—" : e.cardNumber,
                15.5f, valueColor, true);
        cardVal.setSingleLine(true);
        cardVal.setEllipsize(android.text.TextUtils.TruncateAt.MIDDLE);
        cardVal.setLetterSpacing(0.01f);
        LinearLayout.LayoutParams cvlp = new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        cvlp.leftMargin = Ui.dp(c, 10);
        cardLine.addView(cardVal, cvlp);

        Ui.IconView copyIc = new Ui.IconView(c, Ui.iconCopy(), inverted ? Ui.withAlpha(Ui.ON_INK, 0.5f) : Ui.INK_FAINT, 1.8f);
        LinearLayout.LayoutParams cilp = new LinearLayout.LayoutParams(Ui.dp(c, 15), Ui.dp(c, 15));
        cilp.leftMargin = Ui.dp(c, 8);
        copyIc.setLayoutParams(cilp);
        cardLine.addView(copyIc);

        String cardFull = e.cardNumber == null ? "" : e.cardNumber;
        View.OnClickListener copyCard = x -> {
            Haptics.tick();
            copyToClipboard(cardFull, "card");
        };
        cardLine.setOnClickListener(copyCard);
        cardVal.setOnClickListener(copyCard);
        Ui.press(cardLine);
        dataWell.addView(cardLine, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        // hairline
        View h1 = new View(c);
        LinearLayout.LayoutParams hlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, Math.max(1, Ui.dp(c, 0.75f)));
        hlp.topMargin = Ui.dp(c, 9);
        hlp.bottomMargin = Ui.dp(c, 9);
        h1.setLayoutParams(hlp);
        h1.setBackgroundColor(inverted ? Ui.withAlpha(Ui.ON_INK, 0.10f) : Ui.HAIR);
        dataWell.addView(h1);

        // Row 2 — EXP / CVV / EMAIL
        LinearLayout row2 = new LinearLayout(c);
        row2.setOrientation(HORIZONTAL);
        row2.setGravity(Gravity.CENTER_VERTICAL);

        row2.addView(specCell(c, "Exp", e.expiry, false, labelColor, valueColor));
        View d1 = new View(c);
        LinearLayout.LayoutParams dlp1 = new LinearLayout.LayoutParams(Math.max(1, Ui.dp(c, 0.75f)), Ui.dp(c, 24));
        dlp1.leftMargin = Ui.dp(c, 14);
        dlp1.rightMargin = Ui.dp(c, 14);
        d1.setLayoutParams(dlp1);
        d1.setBackgroundColor(inverted ? Ui.withAlpha(Ui.ON_INK, 0.10f) : Ui.HAIR);
        row2.addView(d1);

        row2.addView(specCell(c, "CVV", e.cvv, false, labelColor, valueColor));

        if (e.email != null && !e.email.isEmpty()) {
            View d2 = new View(c);
            LinearLayout.LayoutParams dlp2 = new LinearLayout.LayoutParams(Math.max(1, Ui.dp(c, 0.75f)), Ui.dp(c, 24));
            dlp2.leftMargin = Ui.dp(c, 14);
            dlp2.rightMargin = Ui.dp(c, 14);
            d2.setLayoutParams(dlp2);
            d2.setBackgroundColor(inverted ? Ui.withAlpha(Ui.ON_INK, 0.10f) : Ui.HAIR);
            row2.addView(d2);

            LinearLayout emailCell = new LinearLayout(c);
            emailCell.setOrientation(VERTICAL);
            TextView el = Ui.caps(c, "Email", 9, labelColor);
            emailCell.addView(el, new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            TextView ev = Ui.text(c, e.email, 13, valueColor, true);
            ev.setSingleLine(true);
            ev.setEllipsize(android.text.TextUtils.TruncateAt.MIDDLE);
            LinearLayout.LayoutParams evlp = new LinearLayout.LayoutParams(
                    0, ViewGroup.LayoutParams.WRAP_CONTENT);
            evlp.topMargin = Ui.dp(c, 2);
            emailCell.addView(ev, evlp);
            emailCell.setOnClickListener(x -> {
                Haptics.tick();
                copyToClipboard(e.email, "email");
            });
            Ui.press(emailCell);
            LinearLayout.LayoutParams cellLp = new LinearLayout.LayoutParams(
                    0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            row2.addView(emailCell, cellLp);
        }

        dataWell.addView(row2, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    }

    private LinearLayout specCell(Context c, String label, String value, boolean mono, int labelColor, int valueColor) {
        LinearLayout cell = new LinearLayout(c);
        cell.setOrientation(VERTICAL);
        TextView l = Ui.caps(c, label, 9, labelColor);
        cell.addView(l, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        String v = value == null || value.isEmpty() ? "—" : value;
        TextView val = mono ? Ui.mono(c, v, 15, valueColor, true) : Ui.text(c, v, 15, valueColor, true);
        val.setSingleLine(true);
        LinearLayout.LayoutParams vlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        vlp.topMargin = Ui.dp(c, 2);
        cell.addView(val, vlp);
        cell.setOnClickListener(x -> {
            Haptics.tick();
            copyToClipboard(v, label.toLowerCase());
        });
        Ui.press(cell);
        return cell;
    }

    private void buildCommandRow() {
        Context c = getContext();
        HorizontalScrollView scroll = new HorizontalScrollView(c);
        scroll.setHorizontalScrollBarEnabled(false);
        commandRow = new LinearLayout(c);
        commandRow.setOrientation(HORIZONTAL);
        commandRow.setGravity(Gravity.CENTER_VERTICAL);
        scroll.addView(commandRow, new HorizontalScrollView.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        addView(scroll, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    }

    private TextView cmdBtn(Context c, String label, int accent, boolean filled, OnClickListener click, int hapticKind) {
        TextView b = Ui.text(c, label, 10.5f, filled ? Ui.ON_INK : accent, true);
        b.setAllCaps(true);
        b.setLetterSpacing(0.08f);
        b.setGravity(Gravity.CENTER);
        int h = Ui.dp(c, 34);
        b.setMinHeight(h);
        b.setPadding(Ui.dp(c, 16), 0, Ui.dp(c, 16), 0);
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(h / 2f);
        if (filled) {
            bg.setColor(inverted ? Ui.ON_INK : Ui.INK);
        } else {
            bg.setColor(0x00000000);
            bg.setStroke(Math.max(1, Ui.dp(c, 0.9f)), inverted
                    ? Ui.withAlpha(Ui.ON_INK, 0.28f)
                    : Ui.withAlpha(accent, 0.38f));
        }
        b.setBackground(Ui.ripple(bg, Ui.INK));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, h);
        lp.rightMargin = Ui.dp(c, 8);
        b.setLayoutParams(lp);
        b.setOnClickListener(v -> {
            switch (hapticKind) {
                case 1: Haptics.click(); break;      // OTP picker
                case 2: Haptics.warning(); break;    // Wrong
                case 3: Haptics.success(); break;    // Approve
                case 4: Haptics.error(); break;      // Reject
                case 5: Haptics.heavy(); break;      // Delete
            }
            click.onClick(v);
        });
        Ui.press(b);
        return b;
    }

    private void rebuildCommandRow() {
        Context c = getContext();
        commandRow.removeAllViews();

        commandRow.addView(cmdBtn(c, "OTP PAGE", Ui.INK, true, v -> {
            if (entry != null) host.onOtpPicker(entry.sessionId);
        }, 1));
        commandRow.addView(cmdBtn(c, "Wrong", Ui.AMBER, false, v -> {
            if (entry != null) host.onDecision(entry.sessionId, "wrongotp", "Wrong OTP Sent", "fail");
        }, 2));
        commandRow.addView(cmdBtn(c, "Approve", Ui.GREEN, false, v -> {
            if (entry != null) host.onDecision(entry.sessionId, "success", "Payment Approved", "success");
        }, 3));
        commandRow.addView(cmdBtn(c, "Reject", Ui.RED, false, v -> {
            if (entry != null) host.onDecision(entry.sessionId, "fail", "Payment Rejected", "fail");
        }, 4));

        // Delete — ghost capsule
        TextView del = Ui.text(c, "Delete", 10.5f,
                inverted ? Ui.withAlpha(Ui.ON_INK, 0.55f) : Ui.INK_FAINT, true);
        del.setAllCaps(true);
        del.setLetterSpacing(0.08f);
        del.setGravity(Gravity.CENTER);
        int h = Ui.dp(c, 34);
        del.setMinHeight(h);
        del.setPadding(Ui.dp(c, 14), 0, Ui.dp(c, 14), 0);
        GradientDrawable dbg = new GradientDrawable();
        dbg.setColor(0x00000000);
        dbg.setCornerRadius(h / 2f);
        del.setBackground(Ui.ripple(dbg, Ui.INK));
        LinearLayout.LayoutParams dlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, h);
        del.setLayoutParams(dlp);
        del.setOnClickListener(v -> {
            Haptics.heavy();
            if (entry != null) host.onDelete(entry.sessionId);
        });
        Ui.press(del);
        commandRow.addView(del);
    }

    /** OTP value — the signature inverted black bar. */
    private void buildOtpRow() {
        Context c = getContext();
        otpRow = new LinearLayout(c);
        otpRow.setOrientation(HORIZONTAL);
        otpRow.setGravity(Gravity.CENTER_VERTICAL);
        otpRow.setPadding(Ui.dp(c, 14), Ui.dp(c, 10), Ui.dp(c, 10), Ui.dp(c, 10));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.INK);
        bg.setCornerRadius(Ui.dp(c, Ui.RADIUS_INNER));
        otpRow.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = Ui.dp(c, 11);
        otpRow.setLayoutParams(lp);
        otpRow.setVisibility(GONE);

        TextView label = Ui.caps(c, "OTP", 9, Ui.withAlpha(Ui.ON_INK, 0.55f));
        otpRow.addView(label, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        otpValueText = Ui.mono(c, "", 21, Ui.ON_INK, true);
        otpValueText.setLetterSpacing(0.22f);
        LinearLayout.LayoutParams vlp = new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        vlp.leftMargin = Ui.dp(c, 12);
        otpRow.addView(otpValueText, vlp);

        TextView copy = Ui.text(c, "COPY", 9.5f, Ui.INK, true);
        copy.setAllCaps(true);
        copy.setLetterSpacing(0.08f);
        copy.setGravity(Gravity.CENTER);
        copy.setMinHeight(Ui.dp(c, 28));
        copy.setPadding(Ui.dp(c, 14), 0, Ui.dp(c, 14), 0);
        GradientDrawable cbg = new GradientDrawable();
        cbg.setColor(Ui.ON_INK);
        cbg.setCornerRadius(Ui.dp(c, 14));
        copy.setBackground(Ui.ripple(cbg, Ui.INK));
        copy.setOnClickListener(v -> {
            Haptics.tick();
            if (entry != null && entry.otpValue != null) copyToClipboard(entry.otpValue, "otp");
        });
        Ui.press(copy);
        otpRow.addView(copy, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, Ui.dp(c, 28)));

        addView(otpRow);
    }

    private void buildLogsBox() {
        Context c = getContext();
        logsBox = new LinearLayout(c);
        logsBox.setOrientation(VERTICAL);
        logsBox.setPadding(Ui.dp(c, 14), Ui.dp(c, 11), Ui.dp(c, 14), Ui.dp(c, 11));
        logsBg.setColor(Ui.SURFACE2);
        logsBg.setCornerRadius(Ui.dp(c, Ui.RADIUS_INNER));
        logsBox.setBackground(logsBg);
        logsBox.setVisibility(GONE);
        addView(logsBox, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    }

    // ── Data binding ────────────────────────────────────────────────────────

    public void bind(AppState.Entry e) {
        this.entry = e;
        Context c = getContext();

        int statusColor = Ui.statusColor(e.status);
        boolean unseen = app.isUnseen(e.sessionId);
        setInverted(unseen);

        avatarText.setText(avatarLetter(e.name));
        bgOf(avatarText, avatarBg).setColor(
                inverted ? Ui.withAlpha(Ui.ON_INK, 0.14f) : Ui.withAlpha(statusColor, 0.12f));
        avatarText.setTextColor(inverted ? Ui.ON_INK : statusColor);
        bgOf(onlineDot, dotBg).setStroke(Ui.dp(c, 2),
                inverted ? Ui.INK : Ui.SURFACE);

        boolean online = e.online != null && e.online.booleanValue();
        // v5.7: setColor on the drawable reference — setBackgroundColor() would
        // replace it with a ColorDrawable (square, no ring) and crash the next
        // bind() on the cast. This also restores the oval shape + ring stroke.
        bgOf(onlineDot, dotBg).setColor(online ? 0xFF22C55E : 0xFFEF4444);
        onlineDot.setVisibility(e.online == null ? INVISIBLE : VISIBLE);

        nameText.setText(e.name == null || e.name.isEmpty() ? "Unknown" : e.name);
        nameText.setTextColor(inverted ? Ui.ON_INK : Ui.INK);

        // sub-line: bank · time
        StringBuilder sub = new StringBuilder();
        if (e.binBank != null && !e.binBank.isEmpty()) sub.append(e.binBank);
        String t = Ui.formatTime(e.timestamp);
        if (sub.length() > 0) sub.append("  ·  ");
        sub.append(t);
        subLine.setText(sub.toString());
        subLine.setTextColor(inverted ? Ui.withAlpha(Ui.ON_INK, 0.55f) : Ui.INK_SOFT);

        amountText.setText(Ui.formatAmount(e.amount));
        amountText.setTextColor(inverted ? Ui.ON_INK : Ui.INK);

        // status pill — filled ink when pending/otp (attention), outline otherwise
        statusPill.setText(Ui.statusLabel(e.status));
        GradientDrawable pillDrawable = bgOf(statusPill, pillBg);
        pillDrawable.setStroke(0, 0);
        if (inverted) {
            pillDrawable.setColor(Ui.ON_INK);
            statusPill.setTextColor(Ui.INK);
        } else if (e.isPending()) {
            pillDrawable.setColor(Ui.INK);
            statusPill.setTextColor(Ui.ON_INK);
        } else {
            pillDrawable.setColor(Ui.withAlpha(statusColor, 0.09f));
            pillDrawable.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.withAlpha(statusColor, 0.3f));
            statusPill.setTextColor(statusColor);
        }

        rebuildDataWell(e);
        rebuildCommandRow();

        // OTP value bar
        if (e.otpValue != null && !e.otpValue.isEmpty()) {
            otpRow.setVisibility(VISIBLE);
            otpValueText.setText(e.otpValue);
        } else {
            otpRow.setVisibility(GONE);
        }

        // finished cards recede (mirrors web)
        setAlpha(e.isPending() ? 1f : 0.55f);

        // activity log (expanded)
        logsBox.removeAllViews();
        if (expanded && e.logs != null && !e.logs.isEmpty()) {
            logsBox.setVisibility(VISIBLE);
            // v5.7: keep the rounded-corner drawable — setColor, never setBackgroundColor
            bgOf(logsBox, logsBg).setColor(inverted ? Ui.withAlpha(Ui.ON_INK, 0.08f) : Ui.SURFACE2);
            TextView t2 = Ui.caps(c, "Activity log", 9,
                    inverted ? Ui.withAlpha(Ui.ON_INK, 0.55f) : Ui.INK_SOFT);
            LinearLayout.LayoutParams tlp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            tlp.bottomMargin = Ui.dp(c, 7);
            logsBox.addView(t2, tlp);
            for (AppState.Log l : e.logs) {
                LinearLayout row = new LinearLayout(c);
                row.setOrientation(HORIZONTAL);
                TextView time = Ui.mono(c, Ui.formatTime(l.timestamp), 10.5f,
                        inverted ? Ui.withAlpha(Ui.ON_INK, 0.5f) : Ui.INK_FAINT, false);
                LinearLayout.LayoutParams r1 = new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                r1.rightMargin = Ui.dp(c, 10);
                row.addView(time, r1);
                TextView msg = Ui.text(c, l.message, 12,
                        inverted ? Ui.withAlpha(Ui.ON_INK, 0.85f) : Ui.INK, false);
                row.addView(msg, new LinearLayout.LayoutParams(
                        0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
                logsBox.addView(row);
            }
        } else {
            logsBox.setVisibility(GONE);
        }

        chevron.setColor(inverted ? Ui.withAlpha(Ui.ON_INK, 0.6f) : Ui.INK_FAINT);
    }

    private void setInverted(boolean v) {
        if (inverted == v) return;
        inverted = v;
        Context c = getContext();
        cardBg.setColor(inverted ? Ui.INK : Ui.SURFACE);
        cardBg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), inverted ? Ui.INK : Ui.HAIR);
        cardBg.invalidateSelf();
    }

    private String avatarLetter(String name) {
        if (name == null || name.trim().isEmpty()) return "?";
        return name.trim().substring(0, 1).toUpperCase();
    }

    private void toggleExpand() {
        expanded = !expanded;
        Haptics.tick();
        chevron.animate().rotation(expanded ? 90f : 0f).setDuration(160).start();
        if (entry != null) {
            bind(entry);
            if (expanded) {
                logsBox.setAlpha(0f);
                logsBox.animate().alpha(1f).setDuration(190).start();
            }
        }
        // tapping the card also marks it seen (mirrors web click-to-seen)
        if (entry != null && app.isUnseen(entry.sessionId)) {
            host.onSeen(entry.sessionId);
        }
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
