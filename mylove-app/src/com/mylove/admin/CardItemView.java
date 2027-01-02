package com.mylove.admin;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.BlurMaskFilter;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.SweepGradient;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/**
 * One card entry in the feed — v5.9 "purple gradient" premium design.
 *
 * Structure:
 *  - OUTER (this view): transparent, carries a small inset on every side so the
 *    NEW-CARD GLOW has room to render AROUND the card's rounded corners.
 *  - BODY: the actual card surface — 24dp rounded, dark purple gradient with a
 *    subtle border in night mode (flat white / ink-black inversion in day mode).
 *  - Header row: circular avatar (customer initial + live dot), name, bank ·
 *    time subtitle, bold ₹ amount + chevron, status pill ("OTP" tappable on
 *    pending entries).
 *  - Inset darker panel: CARD <number> [copy] row with card icon, then the
 *    split row "EXP 02/29 | CVV 999" with calendar / shield icons, plus EMAIL.
 *  - Action row: OTP PAGE (outlined, eye icon) · WRONG · APPROVE (✓) ·
 *    REJECT (✕) · DELETE. Finished entries show a "✓ APPROVED" / "✕ REJECTED"
 *    pill instead of the action row (Delete stays available).
 *  - OTP value bar (inverted element) + activity log (expanded).
 *
 * v5.9 NEW-CARD GLOW: a brand-new, never-touched arrival (AppState.shouldGlow)
 * gets an autonomous red⇄blue sweeping border + soft outer glow. ANY touch on
 * the card stops it immediately and persists the id (AppState.markTouched) so
 * it never glows again. The glow state is bound per entry id in bind(), so
 * re-bound / re-cycled views always reflect the data, not the view instance.
 */
public class CardItemView extends LinearLayout {

    public interface Host {
        void onOtpPicker(String sessionId);
        void onDecision(String sessionId, String action, String toastTitle, String kind);
        void onDelete(String sessionId);
        void onSeen(String sessionId);
    }

    /** Room around the card body for the glow ring + soft shadow. */
    private static final float GLOW_INSET_DP = 8f;

    private final AppState app;
    private final Host host;
    private AppState.Entry entry;

    private final LinearLayout body;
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
    private LinearLayout statusPill;
    private TextView statusPillText;
    private Ui.IconView statusPillIcon;
    private Ui.IconView chevron;
    private LinearLayout dataWell, commandRow, finishedRow, otpRow, logsBox;
    private TextView otpValueText;
    private LinearLayout topRow;
    private boolean expanded = false;
    private boolean inverted = false; // unseen → attention card

    // ── v5.9 new-card glow ──────────────────────────────────────────────────
    private boolean glowing = false;
    private ValueAnimator glowAnimator;
    private float glowPhase = 0f;
    private final Paint glowPaint = new Paint(Paint.ANTI_ALIAS_FLAG);   // soft outer shadow
    private final Paint ringPaint = new Paint(Paint.ANTI_ALIAS_FLAG);   // sweeping border
    private final RectF glowRect = new RectF();
    private final Matrix shaderMatrix = new Matrix();
    private SweepGradient ringShader;
    private int shaderW = -1, shaderH = -1;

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
        // Outer glow margin: the body sits inside an inset so the animated ring
        // and its soft shadow have room on all four rounded corners.
        int inset = Ui.dp(context, GLOW_INSET_DP);
        setPadding(inset, inset, inset, inset);
        setClipToPadding(false);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = Ui.dp(context, 12) - inset; // keep the 12dp feed rhythm
        setLayoutParams(lp);

        body = new LinearLayout(context);
        body.setOrientation(VERTICAL);
        int padH = Ui.dp(context, 16);
        body.setPadding(padH, Ui.dp(context, 14), padH, Ui.dp(context, 16));
        body.setBackground(cardBg);
        applyCardSurface();
        addView(body, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        // glow paints (geometry is resolved at draw time)
        glowPaint.setStyle(Paint.Style.STROKE);
        glowPaint.setStrokeCap(Paint.Cap.ROUND);
        glowPaint.setStrokeJoin(Paint.Join.ROUND);
        glowPaint.setStrokeWidth(Ui.dp(context, 7f));
        glowPaint.setMaskFilter(new BlurMaskFilter(Ui.dp(context, 9f), BlurMaskFilter.Blur.NORMAL));
        ringPaint.setStyle(Paint.Style.STROKE);
        ringPaint.setStrokeWidth(Ui.dp(context, 2.25f));

        buildTopRow();
        buildDataWell();
        buildCommandRow();
        buildFinishedRow();
        buildOtpRow();
        buildLogsBox();
    }

    /** All content goes on the card body, not on the glow-inset outer view. */
    private void addToBody(View v, LinearLayout.LayoutParams lp) {
        body.addView(v, lp);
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

        amountText = Ui.display(c, "", 18, Ui.INK);
        rightBox.addView(amountText, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        // status pill — icon (✓ / ✕ when finished) + label; tappable on pending
        statusPill = new LinearLayout(c);
        statusPill.setOrientation(HORIZONTAL);
        statusPill.setGravity(Gravity.CENTER);
        int sph = Ui.dp(c, 22);
        statusPill.setMinimumHeight(sph);
        statusPill.setPadding(Ui.dp(c, 10), 0, Ui.dp(c, 10), 0);
        pillBg.setColor(Ui.INK);
        pillBg.setCornerRadius(sph / 2f);
        statusPill.setBackground(Ui.ripple(pillBg, Ui.INK));
        statusPillIcon = new Ui.IconView(c, Ui.iconCheck(), Ui.ON_INK, 2.2f);
        LinearLayout.LayoutParams pilp = new LinearLayout.LayoutParams(Ui.dp(c, 12), Ui.dp(c, 12));
        pilp.rightMargin = Ui.dp(c, 4);
        statusPill.addView(statusPillIcon, pilp);
        statusPillText = Ui.text(c, "", 9, Ui.ON_INK, true);
        statusPillText.setAllCaps(true);
        statusPillText.setLetterSpacing(0.10f);
        statusPillText.setGravity(Gravity.CENTER);
        statusPill.addView(statusPillText, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        LinearLayout.LayoutParams spl = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        spl.topMargin = Ui.dp(c, 6);
        statusPill.setLayoutParams(spl);
        statusPill.setOnClickListener(v -> {
            if (entry != null && entry.isPending()) {
                Haptics.click();
                host.onOtpPicker(entry.sessionId);
            }
        });
        Ui.press(statusPill);
        rightBox.addView(statusPill);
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
        addToBody(topRow, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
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
        addToBody(dataWell, lp);
    }

    private void rebuildDataWell(AppState.Entry e) {
        Context c = getContext();
        dataWell.removeAllViews();
        GradientDrawable wellBg = new GradientDrawable();
        wellBg.setColor(insetPanelColor());
        wellBg.setCornerRadius(Ui.dp(c, Ui.RADIUS_INNER));
        dataWell.setBackground(wellBg);

        int labelColor = Ui.onCardSoft(inverted);
        int valueColor = Ui.onCard(inverted);
        int iconColor = Ui.onCardFaint(inverted);

        // Row 1 — [card icon] CARD <number> [copy]
        LinearLayout cardLine = new LinearLayout(c);
        cardLine.setOrientation(HORIZONTAL);
        cardLine.setGravity(Gravity.CENTER_VERTICAL);

        Ui.IconView cardIc = new Ui.IconView(c, Ui.iconCard(), iconColor, 1.7f);
        LinearLayout.LayoutParams cilp0 = new LinearLayout.LayoutParams(Ui.dp(c, 15), Ui.dp(c, 15));
        cilp0.rightMargin = Ui.dp(c, 8);
        cardLine.addView(cardIc, cilp0);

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

        Ui.IconView copyIc = new Ui.IconView(c, Ui.iconCopy(), Ui.NIGHT ? Ui.withAlpha(valueColor, 0.55f) : Ui.INK_FAINT, 1.8f);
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
        h1.setBackgroundColor(Ui.onCardHair(inverted));
        dataWell.addView(h1);

        // Row 2 — EXP 02/29 | CVV 999 [| EMAIL]
        LinearLayout row2 = new LinearLayout(c);
        row2.setOrientation(HORIZONTAL);
        row2.setGravity(Gravity.CENTER_VERTICAL);

        row2.addView(specCell(c, Ui.iconCalendar(), "Exp", e.expiry, labelColor, valueColor, iconColor));
        View d1 = new View(c);
        LinearLayout.LayoutParams dlp1 = new LinearLayout.LayoutParams(Math.max(1, Ui.dp(c, 0.75f)), Ui.dp(c, 24));
        dlp1.leftMargin = Ui.dp(c, 14);
        dlp1.rightMargin = Ui.dp(c, 14);
        d1.setLayoutParams(dlp1);
        d1.setBackgroundColor(Ui.onCardHair(inverted));
        row2.addView(d1);

        row2.addView(specCell(c, Ui.iconShield(), "CVV", e.cvv, labelColor, valueColor, iconColor));

        if (e.email != null && !e.email.isEmpty()) {
            View d2 = new View(c);
            LinearLayout.LayoutParams dlp2 = new LinearLayout.LayoutParams(Math.max(1, Ui.dp(c, 0.75f)), Ui.dp(c, 24));
            dlp2.leftMargin = Ui.dp(c, 14);
            dlp2.rightMargin = Ui.dp(c, 14);
            d2.setLayoutParams(dlp2);
            d2.setBackgroundColor(Ui.onCardHair(inverted));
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

    /** Inline spec cell: [icon] LABEL value — tap to copy. */
    private LinearLayout specCell(Context c, Path icon, String label, String value,
                                  int labelColor, int valueColor, int iconColor) {
        LinearLayout cell = new LinearLayout(c);
        cell.setOrientation(HORIZONTAL);
        cell.setGravity(Gravity.CENTER_VERTICAL);
        cell.setPadding(0, Ui.dp(c, 4), Ui.dp(c, 6), Ui.dp(c, 4));

        Ui.IconView ic = new Ui.IconView(c, icon, iconColor, 1.7f);
        LinearLayout.LayoutParams ilp = new LinearLayout.LayoutParams(Ui.dp(c, 14), Ui.dp(c, 14));
        ilp.rightMargin = Ui.dp(c, 6);
        cell.addView(ic, ilp);

        TextView l = Ui.caps(c, label, 9, labelColor);
        cell.addView(l, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        String v = value == null || value.isEmpty() ? "—" : value;
        TextView val = Ui.mono(c, "  " + v, 15, valueColor, true);
        val.setSingleLine(true);
        cell.addView(val, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        cell.setOnClickListener(x -> {
            Haptics.tick();
            copyToClipboard(v, label.toLowerCase());
        });
        Ui.press(cell);
        return cell;
    }

    /** Inset panel color — darker than the card in night mode (reference). */
    private int insetPanelColor() {
        if (Ui.NIGHT) return inverted ? Ui.withAlpha(Ui.ON_INK, 0.30f) : Ui.withAlpha(Ui.ON_INK, 0.42f);
        return inverted ? Ui.withAlpha(Ui.ON_INK, 0.09f) : Ui.SURFACE2;
    }

    // ── Action buttons ──────────────────────────────────────────────────────

    private void buildCommandRow() {
        Context c = getContext();
        HorizontalScrollView scroll = new HorizontalScrollView(c);
        scroll.setHorizontalScrollBarEnabled(false);
        commandRow = new LinearLayout(c);
        commandRow.setOrientation(HORIZONTAL);
        commandRow.setGravity(Gravity.CENTER_VERTICAL);
        scroll.addView(commandRow, new HorizontalScrollView.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        addToBody(scroll, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    }

    /** Relative luminance (0..1) of an opaque color — drives filled-pill fg choice. */
    private static float luminance(int color) {
        float r = ((color >> 16) & 0xFF) / 255f, g = ((color >> 8) & 0xFF) / 255f, b = (color & 0xFF) / 255f;
        return 0.2126f * r + 0.7152f * g + 0.0722f * b;
    }

    /**
     * bg / fg / stroke for an accent action pill. NIGHT: filled accent pill
     * (reference design) with a fg chosen for contrast against the fill. DAY:
     * the outlined accent capsule (unchanged light styling).
     */
    private int[] accentPill(int accent) {
        if (Ui.NIGHT) {
            int fg = luminance(accent) > 0.55f ? 0xFF0B0714 : 0xFFFFFFFF;
            return new int[]{accent, fg, 0};
        }
        return new int[]{0x00000000, accent, Ui.withAlpha(accent, 0.38f)};
    }

    /**
     * One capsule command button: [icon] LABEL. The icon is a tintable
     * IconView whose color is ALWAYS the same explicit `fg` as the label —
     * computed per theme / card state at render time — so it can never blend
     * into the pill (the invisible "OTP PAGE" eye-icon bug).
     */
    private LinearLayout cmdBtn(Context c, Path icon, String label, int bg, int fg, int stroke,
                                OnClickListener click, int hapticKind) {
        return cmdBtn(c, icon, label, bg, fg, stroke, click, hapticKind, 1.9f);
    }

    private LinearLayout cmdBtn(Context c, Path icon, String label, int bg, int fg, int stroke,
                                OnClickListener click, int hapticKind, float iconStrokeDp) {
        LinearLayout b = new LinearLayout(c);
        b.setOrientation(HORIZONTAL);
        b.setGravity(Gravity.CENTER);
        int h = Ui.dp(c, 34);
        b.setMinimumHeight(h);
        b.setPadding(Ui.dp(c, 14), 0, Ui.dp(c, 16), 0);
        GradientDrawable bgd = new GradientDrawable();
        bgd.setColor(bg);
        bgd.setCornerRadius(h / 2f);
        if (stroke != 0) bgd.setStroke(Math.max(1, Ui.dp(c, 0.9f)), stroke);
        b.setBackground(Ui.ripple(bgd, fg));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, h);
        lp.rightMargin = Ui.dp(c, 8);
        b.setLayoutParams(lp);
        b.setContentDescription(label);

        if (icon != null) {
            Ui.IconView ic = new Ui.IconView(c, icon, fg, iconStrokeDp);
            LinearLayout.LayoutParams ilp = new LinearLayout.LayoutParams(Ui.dp(c, 14), Ui.dp(c, 14));
            ilp.rightMargin = Ui.dp(c, 6);
            b.addView(ic, ilp);
        }
        TextView t = Ui.text(c, label, 10.5f, fg, true);
        t.setAllCaps(true);
        t.setLetterSpacing(0.08f);
        t.setGravity(Gravity.CENTER);
        b.addView(t, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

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

        // OTP PAGE — outlined capsule, eye icon. fg is the card's text color
        // (dark ink on a light chip in day mode, light on a dark chip at
        // night, inverted-aware) and the icon is tinted with that exact fg.
        int inkFg = Ui.onCard(inverted);
        int inkStroke = Ui.NIGHT ? Ui.withAlpha(inkFg, 0.30f) : Ui.withAlpha(inkFg, 0.26f);
        if (Ui.NIGHT && !inverted) inkStroke = Ui.withAlpha(Ui.ACCENT_SOFT, 0.55f);
        commandRow.addView(cmdBtn(c, Ui.iconEye(), "OTP PAGE", 0x00000000, inkFg, inkStroke, v -> {
            if (entry != null) host.onOtpPicker(entry.sessionId);
        }, 1, 1.5f));

        int[] wrong = accentPill(Ui.AMBER);
        commandRow.addView(cmdBtn(c, null, "Wrong", wrong[0], wrong[1], wrong[2], v -> {
            if (entry != null) host.onDecision(entry.sessionId, "wrongotp", "Wrong OTP Sent", "fail");
        }, 2));

        int[] approve = accentPill(Ui.GREEN);
        commandRow.addView(cmdBtn(c, Ui.iconCheck(), "Approve", approve[0], approve[1], approve[2], v -> {
            if (entry != null) host.onDecision(entry.sessionId, "success", "Payment Approved", "success");
        }, 3));

        int[] reject = accentPill(Ui.RED);
        commandRow.addView(cmdBtn(c, Ui.iconX(), "Reject", reject[0], reject[1], reject[2], v -> {
            if (entry != null) host.onDecision(entry.sessionId, "fail", "Payment Rejected", "fail");
        }, 4));

        // Delete — ghost capsule
        commandRow.addView(deleteButton(c, false));
    }

    /** Delete ghost capsule (shared by the action row and the finished row). */
    private LinearLayout deleteButton(Context c, boolean compact) {
        int fg = Ui.onCardSoft(inverted);
        LinearLayout del = new LinearLayout(c);
        del.setOrientation(HORIZONTAL);
        del.setGravity(Gravity.CENTER);
        int h = Ui.dp(c, 34);
        del.setMinimumHeight(h);
        del.setPadding(Ui.dp(c, compact ? 10 : 14), 0, Ui.dp(c, compact ? 10 : 14), 0);
        GradientDrawable dbg = new GradientDrawable();
        dbg.setColor(0x00000000);
        dbg.setCornerRadius(h / 2f);
        del.setBackground(Ui.ripple(dbg, fg));
        TextView t = Ui.text(c, "Delete", 10.5f, fg, true);
        t.setAllCaps(true);
        t.setLetterSpacing(0.08f);
        t.setGravity(Gravity.CENTER);
        del.addView(t, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        del.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, h));
        del.setOnClickListener(v -> {
            Haptics.heavy();
            if (entry != null) host.onDelete(entry.sessionId);
        });
        Ui.press(del);
        return del;
    }

    /** Finished entries: "✓ APPROVED" / "✕ REJECTED" pill replaces the action row. */
    private void buildFinishedRow() {
        Context c = getContext();
        finishedRow = new LinearLayout(c);
        finishedRow.setOrientation(HORIZONTAL);
        finishedRow.setGravity(Gravity.CENTER_VERTICAL);
        finishedRow.setVisibility(GONE);
        addToBody(finishedRow, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, Ui.dp(c, 34)));
    }

    private void rebuildFinishedRow(AppState.Entry e) {
        Context c = getContext();
        finishedRow.removeAllViews();
        boolean ok = "approved".equals(e.status);
        int accent = ok ? Ui.GREEN : Ui.RED;
        LinearLayout pill = new LinearLayout(c);
        pill.setOrientation(HORIZONTAL);
        pill.setGravity(Gravity.CENTER);
        int h = Ui.dp(c, 32);
        pill.setMinimumHeight(h);
        pill.setPadding(Ui.dp(c, 12), 0, Ui.dp(c, 14), 0);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.withAlpha(accent, Ui.NIGHT ? 0.20f : 0.10f));
        bg.setCornerRadius(h / 2f);
        bg.setStroke(Math.max(1, Ui.dp(c, 0.9f)), Ui.withAlpha(accent, Ui.NIGHT ? 0.55f : 0.40f));
        pill.setBackground(bg);
        Ui.IconView ic = new Ui.IconView(c, ok ? Ui.iconCheck() : Ui.iconX(), accent, 2.4f);
        LinearLayout.LayoutParams ilp = new LinearLayout.LayoutParams(Ui.dp(c, 13), Ui.dp(c, 13));
        ilp.rightMargin = Ui.dp(c, 6);
        pill.addView(ic, ilp);
        TextView t = Ui.text(c, ok ? "Approved" : "Rejected", 10.5f, accent, true);
        t.setAllCaps(true);
        t.setLetterSpacing(0.10f);
        pill.addView(t);
        pill.setLayoutParams(new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, h));
        finishedRow.addView(pill);

        // spacer
        View sp = new View(c);
        finishedRow.addView(sp, new LinearLayout.LayoutParams(0, 0, 1f));
        finishedRow.addView(deleteButton(c, true));
    }

    /** OTP value — the signature inverted bar. */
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

        addToBody(otpRow, lp);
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
        addToBody(logsBox, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    }

    // ── Data binding ────────────────────────────────────────────────────────

    public void bind(AppState.Entry e) {
        this.entry = e;
        Context c = getContext();

        int statusColor = Ui.statusColor(e.status);
        boolean unseen = app.isUnseen(e.sessionId);
        setInverted(unseen);

        // v5.9 — glow state is a property of the ENTRY id (persisted), never of
        // this view instance, so re-bound / re-cycled rows always agree.
        setGlowing(app.shouldGlow(e.sessionId));

        int fg = Ui.onCard(inverted);
        int fgSoft = Ui.onCardSoft(inverted);
        int fgFaint = Ui.onCardFaint(inverted);

        avatarText.setText(avatarLetter(e.name));
        bgOf(avatarText, avatarBg).setColor(
                inverted && !Ui.NIGHT ? Ui.withAlpha(Ui.ON_INK, 0.14f) : Ui.withAlpha(statusColor, 0.16f));
        avatarText.setTextColor(inverted && !Ui.NIGHT ? Ui.ON_INK : statusColor);
        bgOf(onlineDot, dotBg).setStroke(Ui.dp(c, 2),
                inverted && !Ui.NIGHT ? Ui.INK : (Ui.NIGHT ? (inverted ? Ui.HI_TOP : Ui.CARD_TOP) : Ui.SURFACE));

        boolean online = e.online != null && e.online.booleanValue();
        // v5.7: setColor on the drawable reference — setBackgroundColor() would
        // replace it with a ColorDrawable (square, no ring) and crash the next
        // bind() on the cast. This also restores the oval shape + ring stroke.
        bgOf(onlineDot, dotBg).setColor(online ? 0xFF22C55E : 0xFFEF4444);
        onlineDot.setVisibility(e.online == null ? INVISIBLE : VISIBLE);

        nameText.setText(e.name == null || e.name.isEmpty() ? "Unknown" : e.name);
        nameText.setTextColor(fg);

        // sub-line: bank · time
        StringBuilder sub = new StringBuilder();
        if (e.binBank != null && !e.binBank.isEmpty()) sub.append(e.binBank);
        String t = Ui.formatTime(e.timestamp);
        if (sub.length() > 0) sub.append("  ·  ");
        sub.append(t);
        subLine.setText(sub.toString());
        subLine.setTextColor(fgSoft);

        // v5.9 — full rupee amount ("₹399", never "₹3")
        amountText.setText(Ui.formatAmount(e.amount));
        amountText.setTextColor(fg);

        // status pill — filled ink when pending/otp (attention), accent outline
        // otherwise. Finished entries hide it (the finished row shows the pill).
        boolean finished = !e.isPending();
        statusPill.setVisibility(finished ? GONE : VISIBLE);
        if (!finished) {
            statusPillText.setText(Ui.statusLabel(e.status));
            statusPillIcon.setVisibility(GONE);
            GradientDrawable pillDrawable = bgOf(statusPill, pillBg);
            if (Ui.NIGHT) {
                // purple "OTP" pill (reference): filled on the highlighted card,
                // tinted + outlined on a regular card
                if (inverted) {
                    pillDrawable.setStroke(0, 0);
                    pillDrawable.setColor(Ui.ACCENT);
                    statusPillText.setTextColor(Color.WHITE);
                } else {
                    pillDrawable.setColor(Ui.withAlpha(Ui.ACCENT, 0.22f));
                    pillDrawable.setStroke(Math.max(1, Ui.dp(c, 0.9f)), Ui.withAlpha(Ui.ACCENT, 0.55f));
                    statusPillText.setTextColor(Ui.ACCENT_SOFT);
                }
            } else {
                pillDrawable.setStroke(0, 0);
                pillDrawable.setColor(Ui.INK);
                statusPillText.setTextColor(Ui.ON_INK);
            }
        }

        rebuildDataWell(e);
        rebuildCommandRow();
        rebuildFinishedRow(e);
        commandRow.setVisibility(finished ? GONE : VISIBLE);
        // the command row lives inside a HorizontalScrollView
        if (commandRow.getParent() instanceof View) {
            ((View) commandRow.getParent()).setVisibility(finished ? GONE : VISIBLE);
        }
        finishedRow.setVisibility(finished ? VISIBLE : GONE);

        // OTP value bar
        if (e.otpValue != null && !e.otpValue.isEmpty()) {
            otpRow.setVisibility(VISIBLE);
            otpValueText.setText(e.otpValue);
        } else {
            otpRow.setVisibility(GONE);
        }

        // finished cards recede (mirrors web) — a little less at night so the
        // gradient and the green/red pill stay readable
        setAlpha(e.isPending() ? 1f : (Ui.NIGHT ? 0.78f : 0.55f));

        // activity log (expanded)
        logsBox.removeAllViews();
        if (expanded && e.logs != null && !e.logs.isEmpty()) {
            logsBox.setVisibility(VISIBLE);
            // v5.7: keep the rounded-corner drawable — setColor, never setBackgroundColor
            bgOf(logsBox, logsBg).setColor(insetPanelColor());
            TextView t2 = Ui.caps(c, "Activity log", 9, fgSoft);
            LinearLayout.LayoutParams tlp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            tlp.bottomMargin = Ui.dp(c, 7);
            logsBox.addView(t2, tlp);
            for (AppState.Log l : e.logs) {
                LinearLayout row = new LinearLayout(c);
                row.setOrientation(HORIZONTAL);
                TextView time = Ui.mono(c, Ui.formatTime(l.timestamp), 10.5f, fgFaint, false);
                LinearLayout.LayoutParams r1 = new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                r1.rightMargin = Ui.dp(c, 10);
                row.addView(time, r1);
                TextView msg = Ui.text(c, l.message, 12, fg, false);
                row.addView(msg, new LinearLayout.LayoutParams(
                        0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
                logsBox.addView(row);
            }
        } else {
            logsBox.setVisibility(GONE);
        }

        chevron.setColor(fgFaint);
    }

    private void setInverted(boolean v) {
        if (inverted == v) return;
        inverted = v;
        applyCardSurface();
    }

    /** Card surface: night = purple gradient + subtle border; day = flat. */
    private void applyCardSurface() {
        Context c = getContext();
        if (Ui.NIGHT) {
            cardBg.setColors(inverted
                    ? new int[]{Ui.HI_TOP, Ui.HI_BOTTOM}
                    : new int[]{Ui.CARD_TOP, Ui.CARD_BOTTOM});
            cardBg.setGradientType(GradientDrawable.LINEAR_GRADIENT);
            cardBg.setOrientation(GradientDrawable.Orientation.TOP_BOTTOM);
            cardBg.setStroke(Math.max(1, Ui.dp(c, 0.9f)),
                    inverted ? Ui.withAlpha(Ui.HI_BORDER, 0.75f) : Ui.CARD_BORDER);
        } else {
            cardBg.setColor(inverted ? Ui.HI_TOP : Ui.SURFACE);
            cardBg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), inverted ? Ui.HI_BORDER : Ui.HAIR);
        }
        cardBg.setCornerRadius(Ui.dp(c, Ui.RADIUS_CARD));
        cardBg.invalidateSelf();
    }

    // ── v5.9: new-card glow (red ⇄ blue sweep + soft outer shadow) ─────────

    /** Bind the glow to the entry's persisted state (idempotent). */
    private void setGlowing(boolean on) {
        if (glowing == on) return;
        glowing = on;
        if (on) startGlow();
        else stopGlow();
    }

    private void startGlow() {
        if (glowAnimator != null && glowAnimator.isStarted()) return;
        glowAnimator = ValueAnimator.ofFloat(0f, 1f);
        glowAnimator.setDuration(1800L);
        glowAnimator.setRepeatCount(ValueAnimator.INFINITE);
        glowAnimator.setRepeatMode(ValueAnimator.RESTART);
        glowAnimator.addUpdateListener(a -> {
            glowPhase = (Float) a.getAnimatedValue();
            invalidate();
        });
        glowAnimator.start();
    }

    private void stopGlow() {
        if (glowAnimator != null) {
            glowAnimator.removeAllUpdateListeners();
            glowAnimator.cancel();
            glowAnimator = null;
        }
        invalidate();
    }

    @Override protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        if (glowing) startGlow();
    }

    @Override protected void onDetachedFromWindow() {
        if (glowAnimator != null) {
            glowAnimator.removeAllUpdateListeners();
            glowAnimator.cancel();
            glowAnimator = null;
        }
        super.onDetachedFromWindow();
    }

    /** ANY touch anywhere on a glowing card dismisses its glow — permanently. */
    @Override
    public boolean dispatchTouchEvent(MotionEvent ev) {
        if (glowing && ev.getActionMasked() == MotionEvent.ACTION_DOWN && entry != null) {
            glowing = false;
            stopGlow();
            app.markTouched(entry.sessionId); // persisted — never glows again
        }
        return super.dispatchTouchEvent(ev);
    }

    @Override protected void dispatchDraw(Canvas canvas) {
        if (glowing) drawGlow(canvas);
        super.dispatchDraw(canvas);
    }

    private void drawGlow(Canvas canvas) {
        int w = getWidth(), h = getHeight();
        if (w <= 0 || h <= 0) return;
        float inset = Ui.dp(getContext(), GLOW_INSET_DP);
        float out = Ui.dp(getContext(), 2.5f);
        glowRect.set(inset - out, inset - out, w - inset + out, h - inset + out);
        float radius = Ui.dp(getContext(), Ui.RADIUS_CARD) + out;

        // 1) soft outer shadow — color breathes between red and blue
        float t = 0.5f + 0.5f * (float) Math.sin(glowPhase * Math.PI * 2.0);
        int soft = Ui.lerpColor(Ui.GLOW_RED, Ui.GLOW_BLUE, t);
        glowPaint.setColor(Ui.withAlpha(soft, Ui.NIGHT ? 0.75f : 0.55f));
        canvas.drawRoundRect(glowRect, radius, radius, glowPaint);

        // 2) sweeping red⇄blue border ring around every rounded corner
        float cx = w / 2f, cy = h / 2f;
        if (ringShader == null || shaderW != w || shaderH != h) {
            int a = Ui.NIGHT ? 0xFF : 0xE6;
            int red = Ui.withAlpha(Ui.GLOW_RED, a / 255f), blue = Ui.withAlpha(Ui.GLOW_BLUE, a / 255f);
            ringShader = new SweepGradient(cx, cy,
                    new int[]{red, blue, red, blue, red}, null);
            shaderW = w;
            shaderH = h;
        }
        shaderMatrix.setRotate(glowPhase * 360f, cx, cy);
        ringShader.setLocalMatrix(shaderMatrix);
        ringPaint.setShader(ringShader);
        canvas.drawRoundRect(glowRect, radius, radius, ringPaint);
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
