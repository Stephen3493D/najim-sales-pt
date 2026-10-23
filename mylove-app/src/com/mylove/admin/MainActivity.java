package com.mylove.admin;

import android.Manifest;
import android.app.Activity;
import android.app.Dialog;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.TranslateAnimation;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.PopupMenu;
import android.widget.ScrollView;
import android.widget.TextView;

import java.util.HashMap;
import java.util.List;

/**
 * mylove — the admin panel mirror. Dark, compact, sleek. Shows the live card
 * feed with every command button (OTP pages, Wrong, Approve, Reject, Delete),
 * live visitors with full detail, stock + sound controls, connection status.
 */
public class MainActivity extends Activity implements AppState.Listener, CardItemView.Host {

    private AppState app;
    private final HashMap<String, CardItemView> cardViews = new HashMap<>();

    // header widgets
    private TextView statusPillText;
    private View statusDot;
    private TextView stockBtn;
    private TextView soundBtn;
    private TextView visitorsCount;
    private View visitorsDot;
    // stats
    private TextView statPending, statOtp, statApproved, statRejected, statTotal;
    // feed
    private LinearLayout cardList;
    private LinearLayout emptyState;
    private TextView emptyStatusText;
    private ScrollView feedScroll;
    // toast overlay
    private LinearLayout toastBox;

    private static final int REQ_NOTIF = 4001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        app = AppState.get(this);
        buildUi();
        requestNotifPermission();
        ensureServiceRunning();
    }

    @Override
    protected void onResume() {
        super.onResume();
        app.addListener(this);
        renderAll();
    }

    @Override
    protected void onPause() {
        super.onPause();
        app.removeListener(this);
    }

    // ── UI construction ─────────────────────────────────────────────────────

    private void buildUi() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Ui.BG);

        LinearLayout column = new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);

        // ═══ Header ═══
        column.addView(buildHeader());

        // ═══ Stats bar ═══
        LinearLayout stats = new LinearLayout(this);
        stats.setOrientation(LinearLayout.HORIZONTAL);
        stats.setGravity(Gravity.CENTER_VERTICAL);
        stats.setBackgroundColor(Ui.SURFACE);
        stats.setPadding(Ui.dp(this, 16), Ui.dp(this, 8), Ui.dp(this, 16), Ui.dp(this, 8));
        GradientDrawable divider = new GradientDrawable();
        divider.setColor(Ui.BORDER);
        stats.setBackground(divider);
        statPending = stat(stats, "Pending", Ui.BLUE);
        statOtp = stat(stats, "OTP", Ui.PURPLE);
        statApproved = stat(stats, "Approved", Ui.GREEN);
        statRejected = stat(stats, "Rejected", Ui.RED);
        statTotal = stat(stats, "Total", Ui.TEXT_DIM);
        column.addView(stats);

        // ═══ Visitors bar ═══
        column.addView(buildVisitorsBar());

        // ═══ Feed ═══
        feedScroll = new ScrollView(this);
        feedScroll.setFillViewport(true);
        feedScroll.setVerticalScrollBarEnabled(false);
        cardList = new LinearLayout(this);
        cardList.setOrientation(LinearLayout.VERTICAL);
        cardList.setPadding(Ui.dp(this, 12), Ui.dp(this, 10), Ui.dp(this, 12), Ui.dp(this, 24));
        feedScroll.addView(cardList);
        LinearLayout.LayoutParams flp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f);
        feedScroll.setLayoutParams(flp);
        column.addView(feedScroll);

        root.addView(column, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // ═══ In-app toast overlay (top-right, mirrors web) ═══
        toastBox = new LinearLayout(this);
        toastBox.setOrientation(LinearLayout.VERTICAL);
        toastBox.setGravity(Gravity.END);
        FrameLayout.LayoutParams tlp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP | Gravity.END);
        tlp.rightMargin = Ui.dp(this, 12);
        tlp.topMargin = Ui.dp(this, 72);
        toastBox.setLayoutParams(tlp);
        root.addView(toastBox);

        setContentView(root);
    }

    private View buildHeader() {
        Context c = this;
        LinearLayout header = new LinearLayout(c);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setBackgroundColor(Ui.SURFACE);
        header.setPadding(Ui.dp(c, 14), Ui.dp(c, 10), Ui.dp(c, 12), Ui.dp(c, 10));

        // logo glyph
        ImageView glyph = new ImageView(c);
        glyph.setImageResource(R.drawable.logo_glyph);
        glyph.setBackground(Ui.rounded(c, Ui.withAlpha(Ui.BLUE, 0.14f), 0, 0, 8));
        glyph.setPadding(Ui.dp(c, 5), Ui.dp(c, 5), Ui.dp(c, 5), Ui.dp(c, 5));
        header.addView(glyph, new LinearLayout.LayoutParams(Ui.dp(c, 34), Ui.dp(c, 34)));

        LinearLayout titleBox = new LinearLayout(c);
        titleBox.setOrientation(LinearLayout.VERTICAL);
        LinearLayout.LayoutParams tb = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        tb.leftMargin = Ui.dp(c, 10);
        TextView title = Ui.text(c, "mylove", 16, Ui.TEXT, true);
        title.setLetterSpacing(0.01f);
        titleBox.addView(title);
        TextView sub = Ui.text(c, "PAYMENT CONTROL", 8, Ui.TEXT_FAINT, false);
        sub.setLetterSpacing(0.18f);
        titleBox.addView(sub);
        header.addView(titleBox, tb);

        // LIVE pill
        FrameLayout statusPill = new FrameLayout(c);
        LinearLayout pillInner = new LinearLayout(c);
        pillInner.setOrientation(LinearLayout.HORIZONTAL);
        pillInner.setGravity(Gravity.CENTER_VERTICAL);
        pillInner.setPadding(Ui.dp(c, 8), Ui.dp(c, 4), Ui.dp(c, 8), Ui.dp(c, 4));
        GradientDrawable pillBg = new GradientDrawable();
        pillBg.setCornerRadius(Ui.dp(c, 12));
        pillBg.setColor(Ui.withAlpha(Ui.GREEN, 0.08f));
        pillBg.setStroke(Ui.dp(c, 1), Ui.withAlpha(Ui.GREEN, 0.15f));
        pillInner.setBackground(pillBg);
        statusDot = new View(c);
        GradientDrawable dotBg = new GradientDrawable();
        dotBg.setShape(GradientDrawable.OVAL);
        dotBg.setColor(Ui.GREEN);
        statusDot.setBackground(dotBg);
        pillInner.addView(statusDot, new LinearLayout.LayoutParams(Ui.dp(c, 6), Ui.dp(c, 6)));
        statusPillText = Ui.text(c, "LIVE", 10, Ui.GREEN, true);
        statusPillText.setLetterSpacing(0.04f);
        LinearLayout.LayoutParams spl = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        spl.leftMargin = Ui.dp(c, 5);
        pillInner.addView(statusPillText, spl);
        statusPill.addView(pillInner, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        header.addView(statusPill, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        // Stock button
        stockBtn = pillButton("IN STOCK", Ui.GREEN);
        stockBtn.setOnClickListener(v -> {
            Intent i = new Intent(this, AdminService.class);
            i.setAction(AdminService.ACTION_TOGGLE_STOCK);
            startCommandService(i);
        });
        header.addView(stockBtn, headerBtnParams());

        // Sound button
        soundBtn = pillButton("ULTRA", Ui.PURPLE);
        soundBtn.setOnClickListener(v -> showSoundDialog());
        header.addView(soundBtn, headerBtnParams());

        // Overflow menu
        TextView more = Ui.text(c, "⋮", 18, Ui.TEXT_DIM, true);
        more.setGravity(Gravity.CENTER);
        more.setBackground(Ui.rounded(c, 0x00000000, Ui.BORDER, 1, 7));
        more.setPadding(Ui.dp(c, 6), Ui.dp(c, 2), Ui.dp(c, 6), Ui.dp(c, 2));
        more.setOnClickListener(v -> showOverflowMenu(more));
        LinearLayout.LayoutParams mlp = new LinearLayout.LayoutParams(
                Ui.dp(c, 30), Ui.dp(c, 28));
        mlp.leftMargin = Ui.dp(c, 4);
        more.setLayoutParams(mlp);
        header.addView(more);

        return header;
    }

    private LinearLayout.LayoutParams headerBtnParams() {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, Ui.dp(this, 28));
        lp.leftMargin = Ui.dp(this, 6);
        return lp;
    }

    private TextView pillButton(String label, int color) {
        TextView t = Ui.text(this, label, 10, color, true);
        t.setLetterSpacing(0.04f);
        t.setAllCaps(true);
        t.setGravity(Gravity.CENTER);
        t.setPadding(Ui.dp(this, 10), 0, Ui.dp(this, 10), 0);
        t.setBackground(Ui.rounded(this, Ui.withAlpha(color, 0.08f), Ui.withAlpha(color, 0.20f), 1, 12));
        return t;
    }

    private TextView stat(LinearLayout parent, String label, int color) {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.HORIZONTAL);
        box.setGravity(Gravity.CENTER_VERTICAL);
        TextView l = Ui.text(this, label + " ", 11, Ui.TEXT_DIM, false);
        box.addView(l);
        TextView v = Ui.text(this, "0", 15, color, true);
        box.addView(v);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.rightMargin = Ui.dp(this, 18);
        parent.addView(box, lp);
        return v;
    }

    private View buildVisitorsBar() {
        Context c = this;
        LinearLayout bar = new LinearLayout(c);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setBackgroundColor(Ui.SURFACE2);
        bar.setPadding(Ui.dp(c, 14), Ui.dp(c, 9), Ui.dp(c, 14), Ui.dp(c, 9));

        visitorsDot = new View(c);
        GradientDrawable dotBg = new GradientDrawable();
        dotBg.setShape(GradientDrawable.OVAL);
        dotBg.setColor(0xFF555555);
        visitorsDot.setBackground(dotBg);
        bar.addView(visitorsDot, new LinearLayout.LayoutParams(Ui.dp(c, 8), Ui.dp(c, 8)));

        TextView label = Ui.text(c, "  LIVE VISITORS", 11, Ui.TEXT, true);
        label.setLetterSpacing(0.08f);
        bar.addView(label, new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        visitorsCount = Ui.text(c, "0", 13, 0xFFFFFFFF, true);
        GradientDrawable cbg = new GradientDrawable();
        cbg.setColor(Ui.withAlpha(0xFF10B981, 0.16f));
        cbg.setCornerRadius(Ui.dp(c, 10));
        visitorsCount.setBackground(cbg);
        visitorsCount.setGravity(Gravity.CENTER);
        visitorsCount.setMinWidth(Ui.dp(c, 26));
        visitorsCount.setPadding(Ui.dp(c, 8), Ui.dp(c, 2), Ui.dp(c, 8), Ui.dp(c, 2));
        bar.addView(visitorsCount, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        TextView chev = Ui.text(c, "  ▾", 13, Ui.TEXT_FAINT, true);
        bar.addView(chev, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        bar.setOnClickListener(v -> showVisitorsDialog());
        return bar;
    }

    // ── Rendering ───────────────────────────────────────────────────────────

    private void renderAll() {
        renderHeader();
        renderStats();
        renderFeed(true);
    }

    private void renderHeader() {
        boolean connected = app.isConnected();
        int color = connected ? Ui.GREEN : Ui.RED;
        statusDot.setBackgroundColor(color);
        statusPillText.setText(connected ? "LIVE" : (app.getReconnectAttempt() > 0 ? "RETRY " + app.getReconnectAttempt() : "OFFLINE"));
        statusPillText.setTextColor(color);
        // pill background tint (statusPillText's direct parent = pillInner, holds the pill bg)
        View pill = (View) statusPillText.getParent();
        if (pill != null && pill.getBackground() instanceof GradientDrawable) {
            GradientDrawable g = (GradientDrawable) pill.getBackground();
            g.setColor(Ui.withAlpha(color, 0.08f));
            g.setStroke(Ui.dp(this, 1), Ui.withAlpha(color, 0.15f));
        }

        boolean out = app.isStockOut();
        stockBtn.setText(out ? "STOCK OUT" : "IN STOCK");
        stockBtn.setTextColor(out ? Ui.RED : Ui.GREEN);
        stockBtn.setBackground(Ui.rounded(this, Ui.withAlpha(out ? Ui.RED : Ui.GREEN, out ? 0.10f : 0.08f),
                Ui.withAlpha(out ? Ui.RED : Ui.GREEN, 0.20f), 1, 12));

        soundBtn.setText(soundLabel(app.getSoundLevel()));
        soundBtn.setTextColor(app.getSoundLevel() == 0 ? Ui.TEXT_FAINT : Ui.PURPLE);
        soundBtn.setBackground(Ui.rounded(this,
                Ui.withAlpha(Ui.PURPLE, app.getSoundLevel() == 0 ? 0.04f : 0.10f),
                Ui.withAlpha(Ui.PURPLE, app.getSoundLevel() == 0 ? 0.10f : 0.20f), 1, 12));

        if (emptyStatusText != null) {
            emptyStatusText.setText(app.isConnected() ? "Waiting for incoming data…" : "Connecting…");
        }
        int vc = app.visitorCount();
        visitorsCount.setText(String.valueOf(vc));
        visitorsCount.setTextColor(vc > 0 ? 0xFF10B981 : Ui.TEXT_FAINT);
        visitorsDot.setBackgroundColor(vc > 0 ? 0xFF10B981 : 0xFF555555);
    }

    private String soundLabel(int level) {
        switch (level) {
            case 0: return "OFF";
            case 1: return "LOW";
            case 2: return "MED";
            case 3: return "HIGH";
            default: return "ULTRA";
        }
    }

    private void renderStats() {
        statPending.setText(String.valueOf(app.pendingCount()));
        statOtp.setText(String.valueOf(app.otpCount()));
        statApproved.setText(String.valueOf(app.approvedCount()));
        statRejected.setText(String.valueOf(app.rejectedCount()));
        statTotal.setText(String.valueOf(app.snapshotEntries().size()));
    }

    private void renderFeed(boolean full) {
        if (full) {
            cardList.removeAllViews();
            cardViews.clear();
            List<AppState.Entry> entries = app.snapshotEntries();
            if (entries.isEmpty()) {
                ensureEmptyState();
                cardList.addView(emptyState);
            } else {
                for (AppState.Entry e : entries) {
                    CardItemView v = new CardItemView(this, app, this);
                    v.setTag(e.sessionId);
                    v.bind(e);
                    cardViews.put(e.sessionId, v);
                    cardList.addView(v);
                }
            }
        } else {
            if (emptyState != null && emptyState.getParent() == cardList && app.snapshotEntries().size() > 0) {
                cardList.removeView(emptyState);
            } else if (app.snapshotEntries().isEmpty()) {
                ensureEmptyState();
                if (emptyState.getParent() != cardList) cardList.addView(emptyState);
            }
        }
    }

    private void ensureEmptyState() {
        if (emptyState != null) return;
        Context c = this;
        emptyState = new LinearLayout(c);
        emptyState.setOrientation(LinearLayout.VERTICAL);
        emptyState.setGravity(Gravity.CENTER_HORIZONTAL);
        emptyState.setPadding(0, Ui.dp(c, 90), 0, 0);
        ImageView icon = new ImageView(c);
        icon.setImageResource(R.drawable.logo_glyph);
        icon.setAlpha(0.12f);
        emptyState.addView(icon, new LinearLayout.LayoutParams(Ui.dp(c, 72), Ui.dp(c, 72)));
        TextView t1 = Ui.text(c, "No card submissions yet", 13, Ui.TEXT_FAINT, false);
        LinearLayout.LayoutParams p1 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        p1.topMargin = Ui.dp(c, 12);
        emptyState.addView(t1, p1);
        TextView t2 = Ui.text(c, "", 11, 0xFF333333, false);
        LinearLayout.LayoutParams p2 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        p2.topMargin = Ui.dp(c, 4);
        emptyState.addView(t2, p2);
        emptyStatusText = t2;
        emptyState.setTag("empty");
    }

    // ── AppState.Listener ───────────────────────────────────────────────────

    @Override
    public void onEntriesChanged(String sessionId) {
        runOnUiThread(() -> {
            if (sessionId == null) {
                renderFeed(true);
            } else {
                CardItemView v = cardViews.get(sessionId);
                AppState.Entry e = app.findEntry(sessionId);
                if (e == null) {
                    if (v != null) {
                        cardList.removeView(v);
                        cardViews.remove(sessionId);
                        renderFeed(false);
                    }
                    renderStats();
                    return;
                }
                if (v == null) {
                    // new card — insert at top with slide-in
                    v = new CardItemView(this, app, this);
                    v.setTag(sessionId);
                    v.bind(e);
                    cardViews.put(sessionId, v);
                    if (emptyState != null && emptyState.getParent() == cardList) cardList.removeView(emptyState);
                    cardList.addView(v, 0);
                    TranslateAnimation slide = new TranslateAnimation(0, 0, Ui.dp(this, 14), 0);
                    slide.setDuration(220);
                    v.startAnimation(slide);
                    feedScroll.post(() -> feedScroll.smoothScrollTo(0, 0));
                } else {
                    v.bind(e);
                    // if it moved to top (update), reposition
                    int idx = cardList.indexOfChild(v);
                    if (idx > 0) {
                        cardList.removeView(v);
                        cardList.addView(v, 0);
                    }
                }
                renderStats();
            }
            renderHeader();
        });
    }

    @Override
    public void onVisitorsChanged() {
        runOnUiThread(this::renderHeader);
    }

    @Override
    public void onStatusChanged() {
        runOnUiThread(this::renderHeader);
    }

    @Override
    public void onToast(String title, String desc, String kind) {
        runOnUiThread(() -> pushToast(title, desc, kind));
    }

    // ── In-app toasts (mirror the web NotificationToast) ───────────────────

    private void pushToast(String title, String desc, String kind) {
        Context c = this;
        int accent;
        switch (kind == null ? "info" : kind) {
            case "otp": accent = Ui.PURPLE; break;
            case "card": accent = Ui.GREEN; break;
            case "success": accent = Ui.GREEN; break;
            case "fail": accent = Ui.RED; break;
            case "cancel": accent = Ui.AMBER; break;
            default: accent = Ui.BLUE; break;
        }
        LinearLayout card = new LinearLayout(c);
        card.setOrientation(LinearLayout.VERTICAL);
        int pad = Ui.dp(c, 12);
        card.setPadding(pad + Ui.dp(c, 4), pad - Ui.dp(c, 2), pad, pad - Ui.dp(c, 2));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.withAlpha(accent, 0.12f));
        bg.setCornerRadius(Ui.dp(c, 10));
        bg.setStroke(Ui.dp(c, 1), Ui.withAlpha(accent, 0.25f));
        card.setBackground(bg);

        TextView t = Ui.text(c, title, 13, Ui.TEXT, true);
        card.addView(t);
        TextView d = Ui.text(c, desc, 11, Ui.TEXT_DIM, false);
        LinearLayout.LayoutParams dlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        dlp.topMargin = Ui.dp(c, 2);
        d.setSingleLine(false);
        d.setMaxLines(3);
        card.addView(d, dlp);

        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.topMargin = Ui.dp(c, 8);
        toastBox.addView(card, 0, lp);

        TranslateAnimation slide = new TranslateAnimation(320, 0, 0, 0);
        slide.setDuration(280);
        card.startAnimation(slide);

        card.postDelayed(() -> {
            TranslateAnimation out = new TranslateAnimation(0, 360, 0, 0);
            out.setDuration(240);
            card.startAnimation(out);
            card.postDelayed(() -> {
                try { toastBox.removeView(card); } catch (Throwable ignored) {}
            }, 250);
        }, 5000);
    }

    // ── CardItemView.Host (commands) ────────────────────────────────────────

    @Override
    public void onOtpPicker(String sessionId) {
        showOtpDialog(sessionId);
    }

    @Override
    public void onDecision(String sessionId, String action, String toastTitle, String kind) {
        boolean ok = app.emitDecision(action, sessionId);
        String who = whoFor(sessionId);
        app.toast(toastTitle, who + (ok ? " — command sent" : " — OFFLINE, not sent"), kind);
    }

    @Override
    public void onDelete(String sessionId) {
        app.emitDelete(sessionId);
        app.toast("Card Deleted", whoFor(sessionId), "info");
    }

    @Override
    public void onSeen(String sessionId) {
        app.markSeen(sessionId);
        app.emitMarkSeen(sessionId);
        CardItemView v = cardViews.get(sessionId);
        AppState.Entry e = app.findEntry(sessionId);
        if (v != null && e != null) v.bind(e);
    }

    private String whoFor(String sessionId) {
        AppState.Entry e = app.findEntry(sessionId);
        if (e != null && e.email != null && !e.email.isEmpty()) return e.email;
        return sessionId.length() > 8 ? sessionId.substring(0, 8) : sessionId;
    }

    // ── OTP page picker dialog (mirrors the web's "Choose OTP Page") ────────

    private static final String[][] OTP_PAGES = {
            {"W", "Wibmo OTP", "Bank 3D Secure + merchant table", "otp"},
            {"R", "Razorpay OTP", "Floating card + bottom sheet", "rzp-otp"},
            {"B", "Bank OTP (SBI)", "SBI 3D Secure with merchant details", "bank-otp"},
            {"S", "SBI2 Bank OTP", "New SBI-style + real bank logos", "sbi2-otp"},
            {"A", "Axis Bank OTP", "Axis 3D Secure + EMI details", "axis-otp"},
            {"I", "ICICI Bank OTP", "ICICI self-hosted ACS", "icici-otp"},
            {"C", "SBI Card OTP", "SBI Card + Wibmo ACS", "sbicard-otp"},
            {"K", "Kotak Bank OTP", "Kotak Mahindra + Wibmo ACS", "kotak-otp"},
    };

    private void showOtpDialog(final String sessionId) {
        Context c = this;
        Dialog d = new Dialog(c);
        LinearLayout box = new LinearLayout(c);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setBackgroundColor(Ui.SURFACE);
        box.setPadding(Ui.dp(c, 6), Ui.dp(c, 6), Ui.dp(c, 6), Ui.dp(c, 10));

        TextView title = Ui.text(c, "Choose OTP Page", 14, Ui.TEXT, true);
        title.setPadding(Ui.dp(c, 12), Ui.dp(c, 12), Ui.dp(c, 12), Ui.dp(c, 2));
        box.addView(title);
        TextView sub = Ui.text(c, "Select which screen to show", 10, Ui.TEXT_FAINT, false);
        sub.setPadding(Ui.dp(c, 12), 0, Ui.dp(c, 12), Ui.dp(c, 8));
        box.addView(sub);

        for (final String[] page : OTP_PAGES) {
            LinearLayout row = new LinearLayout(c);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(Ui.dp(c, 12), Ui.dp(c, 10), Ui.dp(c, 12), Ui.dp(c, 10));
            GradientDrawable rb = new GradientDrawable();
            rb.setColor(Ui.SURFACE2);
            rb.setCornerRadius(Ui.dp(c, 8));
            rb.setStroke(Ui.dp(c, 1), Ui.BORDER);
            row.setBackground(rb);

            TextView letter = Ui.text(c, page[0], 14, Ui.BLUE, true);
            letter.setGravity(Gravity.CENTER);
            GradientDrawable lb = new GradientDrawable();
            lb.setColor(Ui.withAlpha(Ui.BLUE, 0.10f));
            lb.setCornerRadius(Ui.dp(c, 7));
            letter.setBackground(lb);
            row.addView(letter, new LinearLayout.LayoutParams(Ui.dp(c, 30), Ui.dp(c, 30)));

            LinearLayout textBox = new LinearLayout(c);
            textBox.setOrientation(LinearLayout.VERTICAL);
            LinearLayout.LayoutParams tlp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            tlp.leftMargin = Ui.dp(c, 10);
            TextView t1 = Ui.text(c, page[1], 12, Ui.TEXT, true);
            textBox.addView(t1);
            TextView t2 = Ui.text(c, page[2], 10, Ui.TEXT_FAINT, false);
            textBox.addView(t2);
            row.addView(textBox, tlp);

            TextView arrow = Ui.text(c, "›", 16, Ui.TEXT_FAINT, true);
            row.addView(arrow);

            row.setOnClickListener(v -> {
                app.emitDecision(page[3], sessionId);
                app.toast(otpToastTitle(page[3]), whoFor(sessionId) + " — OTP page shown", "otp");
                Sound.otp(Sound.levelToVolume(app.getSoundLevel()));
                d.dismiss();
            });
            LinearLayout.LayoutParams rlp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            rlp.topMargin = Ui.dp(c, 4);
            box.addView(row, rlp);
        }

        d.setContentView(box);
        styleDialog(d);
        d.show();
    }

    private String otpToastTitle(String action) {
        switch (action) {
            case "otp": return "Wibmo OTP Sent";
            case "rzp-otp": return "RZP OTP Sent";
            case "bank-otp": return "SBI OTP Sent";
            case "axis-otp": return "Axis OTP Sent";
            case "sbi2-otp": return "SBI2 OTP Sent";
            case "icici-otp": return "ICICI OTP Sent";
            case "sbicard-otp": return "SBI Card OTP Sent";
            case "kotak-otp": return "Kotak OTP Sent";
            default: return "OTP Sent";
        }
    }

    // ── Visitors dialog ─────────────────────────────────────────────────────

    private void showVisitorsDialog() {
        Context c = this;
        List<AppState.Visitor> visitors = app.snapshotVisitors();

        Dialog d = new Dialog(c);
        LinearLayout box = new LinearLayout(c);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setBackgroundColor(Ui.SURFACE);
        box.setPadding(Ui.dp(c, 8), Ui.dp(c, 8), Ui.dp(c, 8), Ui.dp(c, 14));

        LinearLayout header = new LinearLayout(c);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);
        TextView title = Ui.text(c, "Live Visitors (" + visitors.size() + ")", 14, Ui.TEXT, true);
        header.addView(title, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        TextView close = Ui.text(c, "✕", 15, Ui.TEXT_DIM, true);
        close.setPadding(Ui.dp(c, 10), Ui.dp(c, 4), Ui.dp(c, 10), Ui.dp(c, 4));
        close.setOnClickListener(v -> d.dismiss());
        header.addView(close);
        header.setPadding(Ui.dp(c, 8), Ui.dp(c, 8), Ui.dp(c, 8), Ui.dp(c, 8));
        box.addView(header);

        if (visitors.isEmpty()) {
            TextView none = Ui.text(c, "No live visitors right now", 12, Ui.TEXT_FAINT, false);
            none.setPadding(Ui.dp(c, 12), Ui.dp(c, 30), Ui.dp(c, 12), Ui.dp(c, 30));
            none.setGravity(Gravity.CENTER);
            box.addView(none);
        } else {
            ScrollView scroll = new ScrollView(c);
            LinearLayout list = new LinearLayout(c);
            list.setOrientation(LinearLayout.VERTICAL);
            for (AppState.Visitor v : visitors) {
                list.addView(visitorRow(c, v));
            }
            scroll.addView(list);
            box.addView(scroll, new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        }

        d.setContentView(box);
        styleDialog(d);
        d.show();
    }

    private View visitorRow(Context c, AppState.Visitor v) {
        LinearLayout card = new LinearLayout(c);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(Ui.dp(c, 12), Ui.dp(c, 10), Ui.dp(c, 12), Ui.dp(c, 10));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.SURFACE2);
        bg.setCornerRadius(Ui.dp(c, 10));
        bg.setStroke(Ui.dp(c, 1), Ui.BORDER);
        card.setBackground(bg);

        // Row 1: flag + country + returning badge + last seen
        LinearLayout r1 = new LinearLayout(c);
        r1.setOrientation(LinearLayout.HORIZONTAL);
        r1.setGravity(Gravity.CENTER_VERTICAL);
        TextView flagCountry = Ui.text(c,
                (Ui.flagOf(v.countryCode).isEmpty() ? "" : Ui.flagOf(v.countryCode) + " ")
                        + (v.country == null || v.country.isEmpty() ? "Unknown" : v.country),
                13, Ui.TEXT, true);
        r1.addView(flagCountry, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        if (v.isReturning) {
            TextView ret = Ui.text(c, "RETURNING", 8, Ui.AMBER, true);
            ret.setAllCaps(true);
            ret.setPadding(Ui.dp(c, 6), Ui.dp(c, 2), Ui.dp(c, 6), Ui.dp(c, 2));
            GradientDrawable rb = new GradientDrawable();
            rb.setColor(Ui.withAlpha(Ui.AMBER, 0.12f));
            rb.setCornerRadius(Ui.dp(c, 4));
            ret.setBackground(rb);
            r1.addView(ret);
        }
        TextView ago = Ui.text(c, Ui.formatAgo(v.lastSeen), 10, Ui.TEXT_FAINT, false);
        LinearLayout.LayoutParams alp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        alp.leftMargin = Ui.dp(c, 8);
        r1.addView(ago, alp);
        card.addView(r1);

        // Row 2: ip + isp
        TextView ip = Ui.text(c, Ui.maskIp(v.ip) + "  ·  " + (v.isp == null ? "" : v.isp), 11, Ui.TEXT_DIM, false);
        LinearLayout.LayoutParams plp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        plp.topMargin = Ui.dp(c, 3);
        card.addView(ip, plp);

        // Row 3: device · browser · os + page
        TextView dev = Ui.text(c, (v.device == null ? "" : v.device) + " · " + (v.browser == null ? "" : v.browser)
                + " · " + (v.os == null ? "" : v.os), 11, Ui.TEXT_DIM, false);
        LinearLayout.LayoutParams dlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        dlp.topMargin = Ui.dp(c, 2);
        card.addView(dev, dlp);

        LinearLayout r3 = new LinearLayout(c);
        r3.setOrientation(LinearLayout.HORIZONTAL);
        r3.setGravity(Gravity.CENTER_VERTICAL);
        TextView pageLbl = Ui.text(c, "PAGE", 8, Ui.TEXT_FAINT, true);
        pageLbl.setLetterSpacing(0.08f);
        r3.addView(pageLbl);
        TextView page = Ui.text(c, "  " + (v.page == null || v.page.isEmpty() ? "—" : v.page), 11, Ui.TEAL, false);
        r3.addView(page, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        TextView first = Ui.text(c, "since " + Ui.formatTime(v.firstSeen), 10, Ui.TEXT_FAINT, false);
        r3.addView(first);
        LinearLayout.LayoutParams r3lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        r3lp.topMargin = Ui.dp(c, 4);
        card.addView(r3, r3lp);

        LinearLayout.LayoutParams clp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        clp.topMargin = Ui.dp(c, 6);
        card.setLayoutParams(clp);
        return card;
    }

    // ── Sound dialog ────────────────────────────────────────────────────────

    private static final String[] SOUND_LABELS = {"Off", "Low", "Medium", "High", "Ultra"};

    private void showSoundDialog() {
        Context c = this;
        Dialog d = new Dialog(c);
        LinearLayout box = new LinearLayout(c);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setBackgroundColor(Ui.SURFACE);
        box.setPadding(Ui.dp(c, 8), Ui.dp(c, 8), Ui.dp(c, 8), Ui.dp(c, 12));

        TextView title = Ui.text(c, "Alert Sound Volume", 14, Ui.TEXT, true);
        title.setPadding(Ui.dp(c, 10), Ui.dp(c, 10), Ui.dp(c, 10), Ui.dp(c, 8));
        box.addView(title);

        for (int i = 0; i <= 4; i++) {
            final int level = i;
            LinearLayout row = new LinearLayout(c);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(Ui.dp(c, 12), Ui.dp(c, 11), Ui.dp(c, 12), Ui.dp(c, 11));
            GradientDrawable rb = new GradientDrawable();
            rb.setColor(app.getSoundLevel() == level ? Ui.withAlpha(Ui.PURPLE, 0.14f) : Ui.SURFACE2);
            rb.setCornerRadius(Ui.dp(c, 8));
            rb.setStroke(Ui.dp(c, 1), app.getSoundLevel() == level ? Ui.withAlpha(Ui.PURPLE, 0.3f) : Ui.BORDER);
            row.setBackground(rb);

            // mini volume bars (0-3 filled)
            LinearLayout bars = new LinearLayout(c);
            bars.setOrientation(LinearLayout.HORIZONTAL);
            bars.setGravity(Gravity.BOTTOM);
            int[] heights = {Ui.dp(c, 4), Ui.dp(c, 7), Ui.dp(c, 10)};
            for (int b = 0; b < 3; b++) {
                View bar = new View(c);
                GradientDrawable bbg = new GradientDrawable();
                bbg.setColor(level > 0 && b < level ? Ui.PURPLE : 0x26FFFFFF);
                bbg.setCornerRadius(1);
                bar.setBackground(bbg);
                LinearLayout.LayoutParams blp = new LinearLayout.LayoutParams(Ui.dp(c, 3), heights[b]);
                blp.rightMargin = Ui.dp(c, 2);
                bars.addView(bar, blp);
            }
            row.addView(bars);

            TextView lbl = Ui.text(c, "  " + SOUND_LABELS[i], 12,
                    app.getSoundLevel() == level ? Ui.PURPLE : Ui.TEXT_DIM, true);
            row.addView(lbl, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

            if (app.getSoundLevel() == level) {
                TextView check = Ui.text(c, "✓", 13, Ui.PURPLE, true);
                row.addView(check);
            }

            row.setOnClickListener(v -> {
                Intent i2 = new Intent(this, AdminService.class);
                i2.setAction(AdminService.ACTION_SET_SOUND);
                i2.putExtra("soundLevel", level);
                startCommandService(i2);
                d.dismiss();
            });
            LinearLayout.LayoutParams rlp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            rlp.topMargin = Ui.dp(c, 4);
            box.addView(row, rlp);
        }

        d.setContentView(box);
        styleDialog(d);
        d.show();
    }

    // ── Overflow menu ───────────────────────────────────────────────────────

    private void showOverflowMenu(View anchor) {
        PopupMenu pm = new PopupMenu(this, anchor);
        pm.getMenu().add("Reconnect now");
        pm.getMenu().add("Battery optimization");
        pm.getMenu().add("App info");
        pm.setOnMenuItemClickListener(item -> {
            String t = String.valueOf(item.getTitle());
            if ("Reconnect now".equals(t)) {
                Intent i = new Intent(this, AdminService.class);
                i.setAction(AdminService.ACTION_RECONNECT);
                startCommandService(i);
                app.toast("Reconnecting", "Attempting immediate reconnect", "info");
            } else if ("Battery optimization".equals(t)) {
                requestIgnoreBatteryOptimizations();
            } else if ("App info".equals(t)) {
                try {
                    startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                            Uri.fromParts("package", getPackageName(), null)));
                } catch (Throwable ignored) {}
            }
            return true;
        });
        pm.show();
    }

    // ── Helpers ─────────────────────────────────────────────────────────────

    private void styleDialog(Dialog d) {
        try {
            d.getWindow().setBackgroundDrawable(Ui.rounded(this, Ui.SURFACE, Ui.BORDER2, 1, 14));
            d.getWindow().setLayout(
                    (int) (getResources().getDisplayMetrics().widthPixels * 0.92),
                    ViewGroup.LayoutParams.WRAP_CONTENT);
        } catch (Throwable ignored) {}
    }

    private void startCommandService(Intent i) {
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                startForegroundService(i);
            } else {
                startService(i);
            }
        } catch (Throwable ignored) {}
    }

    private void ensureServiceRunning() {
        if (!AdminService.running) {
            startCommandService(new Intent(this, AdminService.class));
        }
    }

    private void requestNotifPermission() {
        if (Build.VERSION.SDK_INT >= 33) {
            if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
            }
        }
    }

    private void requestIgnoreBatteryOptimizations() {
        try {
            Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
            i.setData(Uri.fromParts("package", getPackageName(), null));
            startActivity(i);
        } catch (Throwable t) {
            try {
                startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
            } catch (Throwable ignored) {}
        }
    }

    @Override
    public void onBackPressed() {
        moveTaskToBack(true); // keep the service alive — this is a 24/7 app
    }
}
