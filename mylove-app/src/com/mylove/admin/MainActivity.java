package com.mylove.admin;

import android.Manifest;
import android.app.Activity;
import android.app.Dialog;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.view.animation.AlphaAnimation;
import android.view.animation.Animation;
import android.view.animation.TranslateAnimation;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import java.util.HashMap;
import java.util.List;

/**
 * mylove — v5.0 "World-Time" premium redesign.
 *
 * Design language (from the reference Dribbble shot):
 *  - Light monochrome canvas (#F4F4F6), pure white cards (22dp radius),
 *    ink-black editorial typography with tight tracking.
 *  - INVERTED black elements mark live/attention states: the LIVE pill,
 *    unseen cards, the OTP bar, selected sheet rows.
 *  - Capsule pills everywhere, floating bottom pill navigation bar,
 *    bottom-sheet dialogs with grabber handles.
 *  - Connection-quality indicator (signal bars + latency) in the header.
 *  - Full advanced-haptic vocabulary on every interaction.
 *
 * Functionality is 1:1 with v4: live card feed with all commands, live
 * visitors, stock + sound controls, OTP page picker, reconnect controls.
 */
public class MainActivity extends Activity implements AppState.Listener, CardItemView.Host {

    private AppState app;
    private final HashMap<String, CardItemView> cardViews = new HashMap<>();

    // header widgets
    private LinearLayout statusPillInner;
    private GradientDrawable statusPillBg;
    private TextView statusPillText;
    private View statusDot;
    private GradientDrawable statusDotBg;  // v5.9 — keep the oval; mutate via setColor()
    private View logoDot;          // v5.9 — connection dot on the header avatar
    private GradientDrawable logoDotRef;
    private TextView stockBtn;
    private GradientDrawable stockBg;
    private TextView soundBtn;
    private GradientDrawable soundBg;
    private Ui.IconView soundIcon;
    // connection quality
    private final View[] signalBars = new View[4];
    private TextView latencyText;
    // stats
    private TextView statPending, statOtp, statApproved, statRejected, statTotal;
    // visitors bar
    private TextView visitorsCount;
    private View visitorsDot;
    private GradientDrawable visitorsDotBg;  // v5.9 — keep the oval; mutate via setColor()
    // feed
    private LinearLayout cardList;

    // v5.3 — diagnostics
    private TextView diagChip;                      // amber "!" in the header → report viewer
    private final StringBuilder uiFailures = new StringBuilder(); // which UI sections failed to build
    private boolean renderedOnce = false;
    // v5.1: feed render cap — never build more than FEED_PAGE cards in one pass
    // (hundreds of entries would freeze the main thread → ANR → silent kill on
    // aggressive ROMs). "SHOW ALL" expands on demand.
    private static final int FEED_PAGE = 40;
    private int feedLimit = FEED_PAGE;
    private boolean fullRebuildPending = false;
    // v5.1: crash report banner
    private LinearLayout crashBanner;
    private LinearLayout emptyState;
    private TextView emptyStatusText;
    private ScrollView feedScroll;
    // v5.4 — blank-middle defense: layout audit refs + self-repair state.
    // The v5.3 report proved every section builds ("all sections ok", feed had
    // children) yet the middle renders blank on the admin's Samsung S22 Ultra /
    // Android 16 — a device-specific layout failure no static audit can
    // reproduce. So the app now measures its own hierarchy after layout and
    // (a) writes the exact measurements to the report, (b) repairs a collapsed
    // feed through three escalating strategies, (c) audits the data path
    // (socket/entries/visitors) so the next report is one-shot conclusive.
    private FrameLayout rootRef;
    private LinearLayout columnRef;
    private View headerRef, statsCardRef, visitorsCardRef;
    private int repairStage = 0;
    private long lastStatusMark = 0L;
    private long lastEntryMark = 0L;
    // v5.5 — change-only audit marks (the v5.4 log showed the same audit line
    // repeated 9×; identical consecutive audits no longer spam the report)
    private String lastLayoutMark = "";
    private String lastOverlayMark = "";
    private String lastStateMark = "";
    // toast overlay
    private LinearLayout toastBox;
    // v5.6 — day/night theme toggle button (header) + swap guard
    private FrameLayout themeBtn;
    private boolean themeSwapPending = false;

    private static final int REQ_NOTIF = 4001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Black box FIRST — before anything else can throw.
        CrashGuard.install(this);
        // v5.6 — resolve the day/night theme BEFORE any view or bar color is
        // read, and repaint the window background so a night-mode cold start
        // never flashes the light canvas from the XML theme.
        try {
            Ui.init(this);
            getWindow().setBackgroundDrawable(new ColorDrawable(Ui.BG));
        } catch (Throwable ignored) {
        }
        try {
            app = AppState.get(this);
        } catch (Throwable t) {
            CrashGuard.note("main-state-init", t);
        }
        try {
            Haptics.init(this);
        } catch (Throwable ignored) {
        }
        applySystemBars();
        try {
            buildUi();
        } catch (Throwable t) {
            CrashGuard.note("main-ui-build", t);
            try {
                buildEmergencyUi();
            } catch (Throwable ignored) {
            }
        }
        requestNotifPermission();
        ensureServiceRunning();
    }

    /** System bars follow the active theme (v5.6): light canvas → dark icons,
     *  night canvas → light icons; bar color always matches the canvas. */
    private void applySystemBars() {
        try {
            Window w = getWindow();
            if (Build.VERSION.SDK_INT >= 23) {
                int flags = 0;
                if (!Ui.NIGHT) {
                    flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    if (Build.VERSION.SDK_INT >= 26) flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                }
                w.getDecorView().setSystemUiVisibility(flags);
            }
            w.setStatusBarColor(Ui.BG);
            w.setNavigationBarColor(Ui.BG);
        } catch (Throwable ignored) {}
    }

    @Override
    protected void onResume() {
        super.onResume();
        try {
            if (app != null) app.addListener(this);
        } catch (Throwable ignored) {
        }
        try {
            renderAll();
        } catch (Throwable t) {
            CrashGuard.note("main-render", t);
        }
        try {
            maybeShowCrashBanner();
        } catch (Throwable ignored) {
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        try {
            if (app != null) app.removeListener(this);
        } catch (Throwable ignored) {
        }
    }

    // ── UI construction ─────────────────────────────────────────────────────

    private void buildUi() {
        FrameLayout root = new FrameLayout(this);
        // v5.9 — deep purple canvas with the reference's soft radial glow
        // top-right (night); flat canvas in day mode.
        root.setBackground(Ui.canvasBackground(this));
        rootRef = root;

        LinearLayout column = new LinearLayout(this);
        column.setOrientation(LinearLayout.VERTICAL);
        columnRef = column;

        // v5.3: every section builds inside its own guard. A failing section
        // is skipped + noted — it can no longer take the whole premium UI
        // down with it (the all-or-nothing build is what produced the
        // all-white middle screen). Whatever builds, shows.
        uiFailures.setLength(0);
        section(column, "header", this::buildHeader);
        section(column, "stats", this::buildStatsCard);
        section(column, "visitors", this::buildVisitorsCard);
        addFeedSection(column);

        // v5.5 LAYER 0 — build-time invariant (the root-cause killer): inside
        // this vertical column NO child may use height=match_parent. A
        // match_parent-height section is measured with the ENTIRE remaining
        // space and starves every later sibling to 0px — exactly the
        // white-middle measurements in the field report (stats ballooned to
        // precisely rootH − hdr − margins, vis/feed collapsed to 0, feed
        // pushed to top=1406px below the 1386px screen). Sections must be
        // wrap_content; the feed is 0dp + weight.
        try {
            for (int i = 0; i < column.getChildCount(); i++) {
                View c = column.getChildAt(i);
                if (!(c.getLayoutParams() instanceof LinearLayout.LayoutParams)) continue;
                LinearLayout.LayoutParams lp = (LinearLayout.LayoutParams) c.getLayoutParams();
                if (lp.height == ViewGroup.LayoutParams.MATCH_PARENT) {
                    lp.height = ViewGroup.LayoutParams.WRAP_CONTENT;
                    c.setLayoutParams(lp);
                    CrashGuard.mark("layout-repair: section " + i + " had match_parent height"
                            + " → wrap_content at build");
                }
            }
        } catch (Throwable t) {
            CrashGuard.note("layout-build-check", t);
        }

        root.addView(column, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        addToastSection(root);
        addBottomNavSection(root);

        setContentView(root);
        // v5.6 — gentle entrance: the freshly built content column rises and
        // fades in (also covers the theme swap, so day ⇄ night crossfades).
        try {
            column.setAlpha(0f);
            column.setTranslationY(Ui.dp(this, 10));
            column.animate().alpha(1f).translationY(0f).setDuration(300)
                    .setInterpolator(Ui.decel()).start();
        } catch (Throwable ignored) {
        }
        CrashGuard.mark("ui-build: " + (uiFailures.length() == 0
                ? "all sections ok" : "FAILED → " + uiFailures.toString().trim()));
        installLayoutAudit();
    }

    // ── v5.4: layout audit + self-repair + data-path telemetry ─────────────

    /**
     * Schedule the audit passes. The first runs shortly after the first frame
     * (measurements are only meaningful once layout has happened), then again
     * after data should have arrived, and once more to confirm any repair.
     */
    private void installLayoutAudit() {
        try {
            FrameLayout root = rootRef;
            if (root == null) return;
            root.postDelayed(this::auditLayout, 700);
            root.postDelayed(this::auditLayout, 2500);
            root.postDelayed(this::auditState, 3000);
            root.postDelayed(this::auditLayout, 9000);
            root.postDelayed(this::auditState, 16000);
        } catch (Throwable t) {
            CrashGuard.note("audit-install", t);
        }
    }

    private int h(View v) { return v == null ? -1 : v.getHeight(); }
    private int w(View v) { return v == null ? -1 : v.getWidth(); }

    /**
     * Measure the real hierarchy and write it to the report. This single mark
     * answers, definitively: is the feed 0-height (weight collapse)? are the
     * cards 0-height? is the column missing children? is something covering
     * the middle? are density/font scale exotic? If the middle is still blank
     * with sane measurements, the cause is below the layout layer and the data
     * audit tells us whether content was even available.
     */
    private void auditLayout() {
        try {
            float dens = 1f, fontScale = 1f;
            try {
                dens = getResources().getDisplayMetrics().density;
                fontScale = getResources().getConfiguration().fontScale;
            } catch (Throwable ignored) {
            }
            String m = "layout-audit: root=" + w(rootRef) + "x" + h(rootRef)
                    + " col=" + w(columnRef) + "x" + h(columnRef)
                    + " kids=" + (columnRef == null ? "?" : columnRef.getChildCount())
                    + " hdr=" + w(headerRef) + "x" + h(headerRef)
                    + " stats=" + w(statsCardRef) + "x" + h(statsCardRef)
                    + " vis=" + w(visitorsCardRef) + "x" + h(visitorsCardRef)
                    + " feed=" + w(feedScroll) + "x" + h(feedScroll)
                    + " list=" + w(cardList) + "x" + h(cardList)
                    + " listN=" + (cardList == null ? "?" : cardList.getChildCount())
                    + " dens=" + dens + " font=" + fontScale;
            if (!m.equals(lastLayoutMark)) {
                lastLayoutMark = m;
                CrashGuard.mark(m);
            }
            // Bounds of every root overlay — proves/disproves "something is
            // covering the middle" without a screenshot.
            try {
                if (rootRef != null) {
                    StringBuilder rb = new StringBuilder("overlays:");
                    for (int i = 0; i < rootRef.getChildCount(); i++) {
                        View c = rootRef.getChildAt(i);
                        rb.append(' ').append(i).append('=')
                                .append(c.getLeft()).append(',').append(c.getTop()).append(',')
                                .append(c.getRight()).append(',').append(c.getBottom())
                                .append(c.getVisibility() == View.VISIBLE ? "" : "/HID");
                    }
                    String om = rb.toString();
                    if (!om.equals(lastOverlayMark)) {
                        lastOverlayMark = om;
                        CrashGuard.mark(om);
                    }
                }
            } catch (Throwable ignored) {
            }
            // v5.5: deterministic enforcement replaces the 3-stage guess-repair.
            // Premium UI only — the emergency UI has a different (simpler)
            // hierarchy and its own fallbacks; repairing it against premium
            // expectations would be noise.
            boolean premium = headerRef != null && statsCardRef != null
                    && visitorsCardRef != null && columnRef != null;
            if (premium) enforceLayout();
        } catch (Throwable t) {
            CrashGuard.note("layout-audit", t);
        }
    }

    /**
     * v5.5 — deterministic enforcement (replaces the v5.4 3-stage repair,
     * which never targeted the offender). The field report showed the stats
     * section ballooning to EXACTLY rootH − hdr − margins (a match_parent-
     * class grab) while vis and the feed starved to 0px and the feed was
     * pushed off-screen (top=1406px on a 1386px screen). Re-applying the
     * FEED's weight — old stage 1 — cannot fix that; the OFFENDING section
     * must be clamped and the feed pinned back ON-screen. Runs after every
     * audit, acts ONLY on violations, never touches a healthy layout.
     */
    private void enforceLayout() {
        try {
            LinearLayout col = columnRef;
            if (col == null || col.getHeight() <= 2) return;
            int colH = col.getHeight();
            boolean changed = false;

            // 1) clamp any non-feed section that outgrew its cap. Caps sit far
            //    above the design's real sizes (hdr ≈16%, stats ≈7%, vis ≈7%
            //    of the column), so they only trip on the degenerate class.
            changed |= clampSection(headerRef, colH * 28 / 100, "hdr");
            changed |= clampSection(statsCardRef, colH * 22 / 100, "stats");
            changed |= clampSection(visitorsCardRef, colH * 16 / 100, "vis");

            // 2) the feed must own a real, ON-screen slice: at least 25% of
            //    the column height AND its top edge above 78% of it.
            ScrollView feed = feedScroll;
            if (feed != null && feed.getParent() == col) {
                LinearLayout.LayoutParams lp = (LinearLayout.LayoutParams) feed.getLayoutParams();
                int feedTop = feed.getTop();
                if (feed.getHeight() < colH * 25 / 100 || feedTop > colH * 78 / 100) {
                    int fixed = 0;
                    for (int i = 0; i < col.getChildCount(); i++) {
                        View c = col.getChildAt(i);
                        if (c == feed || c.getVisibility() == View.GONE) continue;
                        if (!(c.getLayoutParams() instanceof LinearLayout.LayoutParams)) continue;
                        LinearLayout.LayoutParams clp = (LinearLayout.LayoutParams) c.getLayoutParams();
                        fixed += c.getHeight() + clp.topMargin + clp.bottomMargin;
                    }
                    int target = colH - fixed - col.getPaddingTop() - col.getPaddingBottom();
                    if (target < colH * 25 / 100) target = colH * 25 / 100;
                    lp.height = target;
                    lp.weight = 0; // explicit pixel height beats any broken weight pass
                    feed.setLayoutParams(lp);
                    changed = true;
                    repairStage++;
                    CrashGuard.mark("layout-repair: feed pinned h=" + target
                            + "px top=" + feedTop + "px (fixedSections=" + fixed + "px)");
                }
            }

            if (changed) {
                col.requestLayout();
                // if violations persist across two enforcement rounds, stop
                // trusting the ROM's measurement entirely: force EVERY section
                // to explicit deterministic heights so the middle is visible
                // no matter what (and surface the amber report row).
                if (repairStage >= 2) forceExplicitLayout();
                FrameLayout root = rootRef;
                if (root != null) root.postDelayed(this::auditLayout, 300);
            }
        } catch (Throwable t) {
            CrashGuard.note("layout-repair", t);
        }
    }

    /** Force an explicit height on a section that outgrew its cap. */
    private boolean clampSection(View v, int capPx, String name) {
        try {
            if (v == null || capPx <= 0) return false;
            int vh = v.getHeight();
            if (vh <= capPx) return false;
            ViewGroup.LayoutParams lp = v.getLayoutParams();
            lp.height = capPx;
            v.setLayoutParams(lp);
            repairStage++;
            CrashGuard.mark("layout-repair: " + name + " clamped to " + capPx
                    + "px (was " + vh + "px)");
            return true;
        } catch (Throwable t) {
            CrashGuard.note("clamp-section", t);
            return false;
        }
    }

    /**
     * Last resort: explicit pixel heights for every section, computed from
     * the column's real height — but DESIGN-proportioned (v5.6): the header
     * keeps ≈ its natural height, stats/vis get their design heights, the feed
     * takes the exact remainder. No weights, no wrap_content, nothing left to
     * mis-measure — and if this ever fires the UI still looks like itself,
     * not like a hard clamp. (With the v5.6 divider root-cause fix this path
     * should never fire at all; it stays as the final safety net.)
     */
    private void forceExplicitLayout() {
        try {
            LinearLayout col = columnRef;
            if (col == null || col.getHeight() <= 2) return;
            int colH = col.getHeight();
            int hdrH = clampPx(h(headerRef), Ui.dp(this, 92), Ui.dp(this, 150));
            int statsH = clampPx(h(statsCardRef), Ui.dp(this, 64), Ui.dp(this, 130));
            int visH = clampPx(h(visitorsCardRef), Ui.dp(this, 52), Ui.dp(this, 100));
            int used = 0;
            View[] secs = {headerRef, statsCardRef, visitorsCardRef};
            int[] hs = {hdrH, statsH, visH};
            for (int i = 0; i < secs.length; i++) {
                if (secs[i] == null) continue;
                ViewGroup.LayoutParams lp = secs[i].getLayoutParams();
                lp.height = hs[i];
                secs[i].setLayoutParams(lp);
                used += hs[i];
                if (lp instanceof LinearLayout.LayoutParams) {
                    LinearLayout.LayoutParams llp = (LinearLayout.LayoutParams) lp;
                    used += llp.topMargin + llp.bottomMargin;
                }
            }
            if (feedScroll != null && feedScroll.getParent() == col) {
                int feedH = Math.max(colH - used - Ui.dp(this, 8), colH * 30 / 100);
                LinearLayout.LayoutParams flp = new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, feedH);
                feedScroll.setLayoutParams(flp);
            }
            col.requestLayout();
            CrashGuard.mark("layout-repair: FULL explicit layout forced (hdr=" + hdrH
                    + " stats=" + statsH + " vis=" + visH + ")");
            if (cardList != null && cardList.getChildCount() == 0) {
                cardList.addView(buildDiagRow("UI LAYOUT ISSUE DETECTED — TAP FOR REPORT"));
            }
        } catch (Throwable t) {
            CrashGuard.note("repair-final", t);
        }
    }

    /** v5.6 — clamp a measured height into a design-sane range. */
    private int clampPx(int v, int minPx, int maxPx) {
        if (v <= 0) return minPx;
        return Math.max(minPx, Math.min(v, maxPx));
    }

    /**
     * Data-path audit — the other half of the v5.3 mystery: entries=0 with no
     * evidence of whether the socket ever connected. These marks make the
     * connection state, entry count and visitor count visible in the report.
     */
    private void auditState() {
        try {
            AppState a = app;
            String m = "state-audit: connected=" + (a == null ? "?" : a.isConnected())
                    + " attempt=" + (a == null ? "?" : a.getReconnectAttempt())
                    + " entries=" + (a == null ? "?" : a.snapshotEntries().size())
                    + " visitors=" + (a == null ? "?" : a.visitorCount())
                    + " socket=" + (AppState.socketAlive() ? "alive" : "dead")
                    + " stockOut=" + (a == null ? "?" : a.isStockOut());
            // v5.5: change-only — one mark per actual state change (instant on
            // connect/reconnect/data arrival, silent when nothing changed).
            if (!m.equals(lastStateMark)) {
                lastStateMark = m;
                CrashGuard.mark(m);
            }
        } catch (Throwable t) {
            CrashGuard.note("state-audit", t);
        }
    }

    /** v5.5 — post a guard run; safe from anywhere, no-ops without the tree. */
    private void scheduleLayoutGuard(long delayMs) {
        try {
            LinearLayout col = columnRef;
            if (col == null) return;
            col.postDelayed(this::auditLayout, delayMs);
        } catch (Throwable ignored) {
        }
    }

    /** Build + add one guarded section (v5.3). */
    private interface SectionBuilder { View build(); }

    private void section(LinearLayout column, String name, SectionBuilder b) {
        try {
            View v = b.build();
            if (v != null) column.addView(v);
        } catch (Throwable t) {
            CrashGuard.note("ui-section-" + name, t);
            uiFailures.append(name).append(' ');
        }
    }

    private void addFeedSection(LinearLayout column) {
        try {
            feedScroll = new ScrollView(this);
            // v5.4: fillViewport removed — it is the one exotic measuring path
            // in the feed (re-measures the child at viewport height) and adds
            // nothing visually here (content is top-anchored either way).
            // One less moving part on OEM ROMs.
            feedScroll.setVerticalScrollBarEnabled(false);
            cardList = new LinearLayout(this);
            cardList.setOrientation(LinearLayout.VERTICAL);
            cardList.setPadding(Ui.dp(this, 20), Ui.dp(this, 4), Ui.dp(this, 20), Ui.dp(this, 150));
            // v5.4: explicit params instead of relying on generated defaults
            feedScroll.addView(cardList, new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            LinearLayout.LayoutParams flp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f);
            feedScroll.setLayoutParams(flp);
            column.addView(feedScroll);
        } catch (Throwable t) {
            CrashGuard.note("ui-section-feed", t);
            uiFailures.append("feed ");
        }
        if (cardList == null) {
            // feed section failed — plain fallback so the middle still has a
            // render target and can never be a dead white area
            try {
                feedScroll = new ScrollView(this);
                cardList = new LinearLayout(this);
                cardList.setOrientation(LinearLayout.VERTICAL);
                feedScroll.addView(cardList, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
                LinearLayout.LayoutParams flp = new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f);
                feedScroll.setLayoutParams(flp);
                column.addView(feedScroll);
            } catch (Throwable ignored) {
            }
        }
    }

    private void addToastSection(FrameLayout root) {
        try {
            // ═══ In-app toast overlay (top-right, inverted black) ═══
            toastBox = new LinearLayout(this);
            toastBox.setOrientation(LinearLayout.VERTICAL);
            toastBox.setGravity(Gravity.END);
            FrameLayout.LayoutParams tlp = new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP | Gravity.END);
            tlp.rightMargin = Ui.dp(this, 16);
            tlp.topMargin = Ui.dp(this, 64);
            toastBox.setLayoutParams(tlp);
            root.addView(toastBox);
        } catch (Throwable t) {
            CrashGuard.note("ui-section-toast", t);
            uiFailures.append("toast ");
        }
    }

    private void addBottomNavSection(FrameLayout root) {
        try {
            // ═══ Floating bottom pill navigation (signature element) ═══
            root.addView(buildBottomNav());
        } catch (Throwable t) {
            CrashGuard.note("ui-section-nav", t);
            uiFailures.append("nav ");
        }
    }

    private View buildHeader() {
        Context c = this;
        LinearLayout header = new LinearLayout(c);
        header.setOrientation(LinearLayout.VERTICAL);
        header.setPadding(Ui.dp(c, 20), Ui.dp(c, 14), Ui.dp(c, 20), Ui.dp(c, 4));

        // Row 1 — identity + LIVE pill (inverted black = live signature)
        LinearLayout row1 = new LinearLayout(c);
        row1.setOrientation(LinearLayout.HORIZONTAL);
        row1.setGravity(Gravity.CENTER_VERTICAL);

        // v5.9 — circular avatar "m" with the connection status dot (green = live)
        FrameLayout logoWrap = new FrameLayout(c);
        TextView logoChip = Ui.display(c, "m", 17, Ui.ON_INK);
        logoChip.setGravity(Gravity.CENTER);
        GradientDrawable chipBg = Ui.NIGHT ? Ui.accentGradient(c, 19) : new GradientDrawable();
        if (!Ui.NIGHT) {
            chipBg.setShape(GradientDrawable.OVAL);
            chipBg.setColor(Ui.INK);
        }
        logoChip.setBackground(chipBg);
        logoWrap.addView(logoChip, new FrameLayout.LayoutParams(Ui.dp(c, 38), Ui.dp(c, 38)));
        logoDot = new View(c);
        GradientDrawable logoDotBg = new GradientDrawable();
        logoDotBg.setShape(GradientDrawable.OVAL);
        logoDotBg.setColor(Ui.GREEN);
        logoDotBg.setStroke(Ui.dp(c, 2), Ui.NIGHT ? Ui.CARD_TOP : Ui.SURFACE);
        logoDotRef = logoDotBg;
        logoDot.setBackground(logoDotBg);
        FrameLayout.LayoutParams ldlp = new FrameLayout.LayoutParams(Ui.dp(c, 11), Ui.dp(c, 11), Gravity.BOTTOM | Gravity.END);
        logoDot.setLayoutParams(ldlp);
        logoWrap.addView(logoDot);
        try { logoWrap.setElevation(Ui.dp(c, 4)); } catch (Throwable ignored) {}
        row1.addView(logoWrap, new LinearLayout.LayoutParams(Ui.dp(c, 38), Ui.dp(c, 38)));

        LinearLayout titleBox = new LinearLayout(c);
        titleBox.setOrientation(LinearLayout.VERTICAL);
        LinearLayout.LayoutParams tb = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        tb.leftMargin = Ui.dp(c, 12);
        // "mylove" + purple verified check (reference header)
        LinearLayout titleRow = new LinearLayout(c);
        titleRow.setOrientation(LinearLayout.HORIZONTAL);
        titleRow.setGravity(Gravity.CENTER_VERTICAL);
        TextView title = Ui.display(c, "mylove", 21, Ui.INK);
        title.setLetterSpacing(-0.025f);
        titleRow.addView(title, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        FrameLayout verified = new FrameLayout(c);
        GradientDrawable vbg = new GradientDrawable();
        vbg.setShape(GradientDrawable.OVAL);
        vbg.setColor(Ui.ACCENT);
        verified.setBackground(vbg);
        Ui.IconView vIcon = new Ui.IconView(c, Ui.iconVerified(), Color.WHITE, 2.6f);
        FrameLayout.LayoutParams vilp = new FrameLayout.LayoutParams(Ui.dp(c, 13), Ui.dp(c, 13), Gravity.CENTER);
        vilp.leftMargin = Ui.dp(c, 1);
        vIcon.setLayoutParams(vilp);
        verified.addView(vIcon);
        LinearLayout.LayoutParams vlp = new LinearLayout.LayoutParams(Ui.dp(c, 16), Ui.dp(c, 16));
        vlp.leftMargin = Ui.dp(c, 6);
        titleRow.addView(verified, vlp);
        titleBox.addView(titleRow);
        TextView sub = Ui.caps(c, "Payment Control", 8, Ui.INK_SOFT);
        sub.setLetterSpacing(0.22f);
        titleBox.addView(sub);
        row1.addView(titleBox, tb);

        // LIVE pill — inverted black in day mode; purple-tinted with the signal
        // bars inside at night (reference: "● LIVE" + signal icon)
        statusPillInner = new LinearLayout(c);
        statusPillInner.setOrientation(LinearLayout.HORIZONTAL);
        statusPillInner.setGravity(Gravity.CENTER_VERTICAL);
        statusPillInner.setPadding(Ui.dp(c, 11), Ui.dp(c, 6), Ui.dp(c, 11), Ui.dp(c, 6));
        statusPillBg = new GradientDrawable();
        statusPillBg.setCornerRadius(Ui.dp(c, 14));
        statusPillBg.setColor(Ui.INK);
        statusPillInner.setBackground(statusPillBg);
        statusDot = new View(c);
        GradientDrawable dotBg = new GradientDrawable();
        dotBg.setShape(GradientDrawable.OVAL);
        dotBg.setColor(Ui.GREEN);
        statusDotBg = dotBg;
        statusDot.setBackground(dotBg);
        statusPillInner.addView(statusDot, new LinearLayout.LayoutParams(Ui.dp(c, 7), Ui.dp(c, 7)));
        statusPillText = Ui.text(c, "LIVE", 10, Ui.ON_INK, true);
        statusPillText.setLetterSpacing(0.06f);
        LinearLayout.LayoutParams spl = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        spl.leftMargin = Ui.dp(c, 6);
        statusPillInner.addView(statusPillText, spl);

        // signal bars live inside the LIVE pill (connection quality at a glance)
        LinearLayout bars = new LinearLayout(c);
        bars.setOrientation(LinearLayout.HORIZONTAL);
        bars.setGravity(Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        int[] heights = {3, 5, 7, 9};
        for (int i = 0; i < 4; i++) {
            View bar = new View(c);
            GradientDrawable bbg = new GradientDrawable();
            bbg.setColor(Ui.BAR_OFF);
            bbg.setCornerRadius(Ui.dp(c, 1));
            bar.setBackground(bbg);
            LinearLayout.LayoutParams blp = new LinearLayout.LayoutParams(Ui.dp(c, 2), Ui.dp(c, heights[i]));
            blp.rightMargin = Ui.dp(c, 2);
            bars.addView(bar, blp);
            signalBars[i] = bar;
        }
        LinearLayout.LayoutParams blpWrap = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        blpWrap.leftMargin = Ui.dp(c, 9);
        statusPillInner.addView(bars, blpWrap);
        row1.addView(statusPillInner, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        // v5.3 — diagnostics chip: amber "!" next to the LIVE pill, visible
        // ONLY when a report exists. The header always renders, so the report
        // is reachable even when the feed itself is the broken part.
        try {
            diagChip = Ui.text(c, "!", 11, Ui.AMBER, true);
            diagChip.setGravity(Gravity.CENTER);
            GradientDrawable dcbg = new GradientDrawable();
            dcbg.setShape(GradientDrawable.OVAL);
            dcbg.setColor(0x00000000);
            dcbg.setStroke(Math.max(1, Ui.dp(c, 0.9f)), Ui.withAlpha(Ui.AMBER, 0.45f));
            diagChip.setBackground(dcbg);
            LinearLayout.LayoutParams dclp = new LinearLayout.LayoutParams(Ui.dp(c, 20), Ui.dp(c, 20));
            dclp.leftMargin = Ui.dp(c, 8);
            diagChip.setLayoutParams(dclp);
            diagChip.setVisibility(View.GONE);
            diagChip.setContentDescription("View issue report");
            diagChip.setOnClickListener(v -> {
                Haptics.click();
                showCrashReportDialog();
            });
            row1.addView(diagChip, dclp);
        } catch (Throwable t) {
            CrashGuard.note("ui-diag-chip", t);
        }

        // v5.6 — DAY / NIGHT theme toggle: circular icon button at the end of
        // the identity row. Day mode shows the moon (tap → night); night mode
        // shows the sun (tap → day). The whole UI crossfades into the new
        // palette and the choice persists across restarts.
        try {
            themeBtn = new FrameLayout(c);
            GradientDrawable tbg = new GradientDrawable();
            tbg.setShape(GradientDrawable.OVAL);
            tbg.setColor(Ui.SURFACE);
            tbg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.HAIR);
            themeBtn.setBackground(Ui.ripple(tbg, Ui.INK));
            themeBtn.setContentDescription(Ui.NIGHT ? "Switch to day mode" : "Switch to night mode");
            Ui.IconView tIcon = new Ui.IconView(c,
                    Ui.NIGHT ? Ui.iconSun() : Ui.iconMoon(), Ui.INK_SOFT, 1.8f);
            FrameLayout.LayoutParams tilp = new FrameLayout.LayoutParams(
                    Ui.dp(c, 15), Ui.dp(c, 15), Gravity.CENTER);
            tIcon.setLayoutParams(tilp);
            themeBtn.addView(tIcon);
            themeBtn.setOnClickListener(v -> toggleTheme());
            Ui.press(themeBtn);
            LinearLayout.LayoutParams tlp = new LinearLayout.LayoutParams(Ui.dp(c, 32), Ui.dp(c, 32));
            tlp.leftMargin = Ui.dp(c, 8);
            row1.addView(themeBtn, tlp);
        } catch (Throwable t) {
            CrashGuard.note("ui-theme-btn", t);
        }
        header.addView(row1);

        // Row 2 — stock pill · sound pill · connection quality
        LinearLayout row2 = new LinearLayout(c);
        row2.setOrientation(LinearLayout.HORIZONTAL);
        row2.setGravity(Gravity.CENTER_VERTICAL);
        LinearLayout.LayoutParams r2lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        r2lp.topMargin = Ui.dp(c, 12);
        row2.setLayoutParams(r2lp);

        // Stock pill
        stockBtn = pillWithDot(c, "In Stock", Ui.GREEN);
        // v5.2 ROOT-CAUSE FIX: getBackground() here returns the RippleDrawable
        // WRAPPER (pillWithDot sets it via Ui.ripple(...)), not the
        // GradientDrawable — the old blind cast was a guaranteed
        // ClassCastException on every device, which killed buildUi() at open
        // (the original instant-crash) and left stockBg null (the reported
        // status-render NPE at old line 617). Unwrap the chain safely instead.
        stockBg = Ui.unwrapDrawable(stockBtn.getBackground());
        if (stockBg == null) stockBg = new GradientDrawable();
        stockBtn.setOnClickListener(v -> {
            Haptics.toggle(!app.isStockOut());
            Intent i = new Intent(this, AdminService.class);
            i.setAction(AdminService.ACTION_TOGGLE_STOCK);
            startCommandService(i);
        });
        Ui.press(stockBtn);
        row2.addView(stockBtn, pillParams());

        // Sound pill
        soundBtn = Ui.text(c, "ULTRA", 9.5f, Ui.INK, true);
        soundBtn.setAllCaps(true);
        soundBtn.setLetterSpacing(0.08f);
        soundBtn.setGravity(Gravity.CENTER);
        soundBtn.setMinHeight(Ui.dp(c, 30));
        soundBtn.setPadding(Ui.dp(c, 12), 0, Ui.dp(c, 12), 0);
        soundBg = new GradientDrawable();
        soundBg.setCornerRadius(Ui.dp(c, 15));
        soundBg.setColor(Ui.SURFACE);
        soundBg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.HAIR);
        soundBtn.setBackground(Ui.ripple(soundBg, Ui.INK));
        soundIcon = new Ui.IconView(c, Ui.iconVolume(), Ui.INK_SOFT, 1.7f);
        soundIcon.setLayoutParams(new LinearLayout.LayoutParams(Ui.dp(c, 13), Ui.dp(c, 13)));
        LinearLayout soundBox = new LinearLayout(c);
        soundBox.setOrientation(LinearLayout.HORIZONTAL);
        soundBox.setGravity(Gravity.CENTER_VERTICAL);
        soundBox.setOnClickListener(v -> {
            Haptics.click();
            showSoundDialog();
        });
        Ui.press(soundBox);
        LinearLayout.LayoutParams iclp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        iclp.rightMargin = Ui.dp(c, 7);
        soundBox.addView(soundIcon, iclp);
        soundBox.addView(soundBtn, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        GradientDrawable soundBoxBg = new GradientDrawable();
        soundBoxBg.setCornerRadius(Ui.dp(c, 15));
        soundBoxBg.setColor(Ui.SURFACE);
        soundBoxBg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.HAIR);
        soundBox.setPadding(Ui.dp(c, 12), Ui.dp(c, 7), Ui.dp(c, 12), Ui.dp(c, 7));
        soundBox.setBackground(Ui.ripple(soundBoxBg, Ui.INK));
        row2.addView(soundBox, pillParams());

        // Connection quality — latency readout at the end of the row (the signal
        // bars themselves live inside the LIVE pill since v5.9)
        LinearLayout quality = new LinearLayout(c);
        quality.setOrientation(LinearLayout.HORIZONTAL);
        quality.setGravity(Gravity.CENTER_VERTICAL);
        latencyText = Ui.text(c, "", 10, Ui.INK_SOFT, true);
        latencyText.setLetterSpacing(0.02f);
        quality.addView(latencyText);
        LinearLayout.LayoutParams qWrap = new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        qWrap.gravity = Gravity.END | Gravity.CENTER_VERTICAL;
        row2.addView(quality, qWrap);

        headerRef = header;
        return header;
    }

    // ── v5.6: Day / Night theme ──────────────────────────────────────────────

    /**
     * Toggle day ⇄ night: persist the choice, fade the current UI out, rebuild
     * everything under the new palette, fade it back in. Falls back to a plain
     * activity recreate if the swap path ever fails. Double-taps are ignored
     * while a swap is in flight.
     */
    private void toggleTheme() {
        if (themeSwapPending) return;
        try {
            Haptics.click();
            final boolean night = !Ui.NIGHT;
            Ui.setNight(this, night);
            final FrameLayout old = rootRef;
            final Runnable swap = () -> {
                themeSwapPending = false;
                try {
                    applySystemBars();
                    try {
                        getWindow().setBackgroundDrawable(new ColorDrawable(Ui.BG));
                    } catch (Throwable ignored) {
                    }
                    buildUi();
                    renderAll();
                    try {
                        pushToast("Theme", night ? "Night mode on" : "Day mode on", "info");
                    } catch (Throwable ignored) {
                    }
                } catch (Throwable t) {
                    CrashGuard.note("theme-swap", t);
                    try {
                        recreate();
                    } catch (Throwable ignored) {
                    }
                }
            };
            themeSwapPending = true;
            if (old != null) {
                try {
                    old.animate().alpha(0f).setDuration(130).start();
                } catch (Throwable ignored) {
                }
                old.postDelayed(swap, 140);
            } else {
                swap.run();
            }
        } catch (Throwable t) {
            themeSwapPending = false;
            CrashGuard.note("theme-toggle", t);
        }
    }

    private TextView pillWithDot(Context c, String label, int dotColor) {
        TextView t = Ui.text(c, label, 9.5f, Ui.INK, true);
        t.setAllCaps(true);
        t.setLetterSpacing(0.08f);
        t.setGravity(Gravity.CENTER);
        t.setMinHeight(Ui.dp(c, 30));
        t.setPadding(Ui.dp(c, 11), 0, Ui.dp(c, 11), 0);
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(Ui.dp(c, 15));
        bg.setColor(Ui.SURFACE);
        bg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.HAIR);
        t.setBackground(Ui.ripple(bg, Ui.INK));
        t.setCompoundDrawablesWithIntrinsicBounds(makeDot(c, dotColor, 6), null, null, null);
        t.setCompoundDrawablePadding(Ui.dp(c, 7));
        return t;
    }

    private android.graphics.drawable.Drawable makeDot(Context c, int color, int sizeDp) {
        GradientDrawable d = new GradientDrawable();
        d.setShape(GradientDrawable.OVAL);
        d.setColor(color);
        d.setSize(Ui.dp(c, sizeDp), Ui.dp(c, sizeDp));
        return d;
    }

    private LinearLayout.LayoutParams pillParams() {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, Ui.dp(this, 30));
        lp.rightMargin = Ui.dp(this, 8);
        lp.gravity = Gravity.CENTER_VERTICAL;
        return lp;
    }

    /** v5.9 — surface drawable for the stats / visitors cards: purple-tinted
     *  gradient with a subtle border at night, flat white in day mode. */
    private GradientDrawable sectionSurface(float radiusDp) {
        GradientDrawable bg;
        if (Ui.NIGHT) {
            bg = Ui.accentGradient(this, radiusDp);
            // soft purple wash over the card surface (reference "gradient card")
            bg.setColors(new int[]{Ui.lerpColor(Ui.SURFACE, Ui.ACCENT, 0.22f), Ui.SURFACE});
            bg.setOrientation(GradientDrawable.Orientation.TOP_BOTTOM);
            bg.setStroke(Math.max(1, Ui.dp(this, 0.9f)), Ui.CARD_BORDER);
        } else {
            bg = new GradientDrawable();
            bg.setColor(Ui.SURFACE);
            bg.setCornerRadius(Ui.dp(this, radiusDp));
            bg.setStroke(Math.max(1, Ui.dp(this, 0.75f)), Ui.HAIR);
        }
        return bg;
    }

    /** Stats strip — one rounded gradient card, dot · number · label per stat. */
    private View buildStatsCard() {
        Context c = this;
        LinearLayout card = new LinearLayout(c);
        card.setOrientation(LinearLayout.HORIZONTAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setBackground(sectionSurface(Ui.RADIUS_CARD));
        card.setPadding(Ui.dp(c, 6), Ui.dp(c, 16), Ui.dp(c, 6), Ui.dp(c, 14));
        LinearLayout.LayoutParams clp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        clp.setMargins(Ui.dp(c, 20), Ui.dp(c, 10), Ui.dp(c, 20), 0);
        card.setLayoutParams(clp);
        // v5.4: degenerate-proof floor — even if text metrics somehow measure to
        // zero on an OEM ROM, the card still occupies a visible height.
        card.setMinimumHeight(Ui.dp(c, 64));

        statPending = stat(card, "Pending", Ui.PURPLE);
        addDivider(card);
        statOtp = stat(card, "OTP", Ui.BLUE);
        addDivider(card);
        statApproved = stat(card, "Approved", Ui.GREEN);
        addDivider(card);
        statRejected = stat(card, "Rejected", Ui.RED);
        addDivider(card);
        statTotal = stat(card, "Total", Ui.NIGHT ? Ui.INK : Ui.INK_SOFT);
        statsCardRef = card;
        return card;
    }

    private void addDivider(LinearLayout parent) {
        // ═══ v5.6 ROOT-CAUSE FIX — the white/grey middle screen, present since
        // v5.0 ═══
        // This used to add the divider with WRAP_CONTENT × WRAP_CONTENT
        // params, silently DISCARDING divider()'s explicit 26dp height. A
        // bare android.view.View measured with an AT_MOST height spec returns
        // the ENTIRE spec size (View.getDefaultSize), so inside the horizontal
        // stats card — itself measured AT_MOST by the vertical column — every
        // divider measured the FULL remaining screen height. The stats card
        // ballooned to exactly colH − hdr − margins (1251px on the field
        // device), starving the visitors card AND the feed to 0px and pushing
        // the feed below the screen: the blank middle. v5.2–v5.5 fought the
        // symptoms (guards, clamps, forced heights); this one line removes the
        // mechanism itself. Dividers now carry EXACT pixel heights.
        View v = divider();
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                Math.max(1, Ui.dp(this, 0.75f)), Ui.dp(this, 30));
        lp.gravity = Gravity.CENTER_VERTICAL;
        parent.addView(v, lp);
    }

    private View divider() {
        Context c = this;
        View v = new View(c);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(Math.max(1, Ui.dp(c, 0.75f)), Ui.dp(c, 30));
        lp.gravity = Gravity.CENTER_VERTICAL;
        v.setLayoutParams(lp);
        v.setBackgroundColor(Ui.HAIR);
        return v;
    }

    /** One stat: colored dot above the number above the tracked label (reference). */
    private TextView stat(LinearLayout parent, String label, int dotColor) {
        Context c = this;
        LinearLayout box = new LinearLayout(c);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER_HORIZONTAL);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        lp.gravity = Gravity.CENTER_VERTICAL;

        View dot = new View(c);
        dot.setBackground(makeDot(c, dotColor, 5));
        LinearLayout.LayoutParams dlp = new LinearLayout.LayoutParams(Ui.dp(c, 5), Ui.dp(c, 5));
        dlp.bottomMargin = Ui.dp(c, 4);
        box.addView(dot, dlp);

        TextView v = Ui.display(c, "0", 21, Ui.INK);
        v.setLetterSpacing(-0.01f);
        box.addView(v, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        TextView l = Ui.caps(c, label, 7.5f, Ui.INK_SOFT);
        LinearLayout.LayoutParams llp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        llp.topMargin = Ui.dp(c, 3);
        box.addView(l, llp);

        parent.addView(box, lp);
        return v;
    }

    /** Visitors card — surface, people icon in a rounded square, live count,
     *  a small area sparkline and a chevron (reference "Live Visitors"). */
    private View buildVisitorsCard() {
        Context c = this;
        LinearLayout card = new LinearLayout(c);
        card.setOrientation(LinearLayout.HORIZONTAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setBackground(Ui.ripple(sectionSurface(Ui.RADIUS_CARD), Ui.INK));
        card.setPadding(Ui.dp(c, 14), Ui.dp(c, 13), Ui.dp(c, 14), Ui.dp(c, 13));
        LinearLayout.LayoutParams clp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        clp.setMargins(Ui.dp(c, 20), Ui.dp(c, 10), Ui.dp(c, 20), Ui.dp(c, 6));
        card.setLayoutParams(clp);
        card.setMinimumHeight(Ui.dp(c, 60));

        // people icon inside a rounded square
        FrameLayout iconBox = new FrameLayout(c);
        GradientDrawable iconBg = new GradientDrawable();
        iconBg.setCornerRadius(Ui.dp(c, Ui.RADIUS_CHIP));
        iconBg.setColor(Ui.NIGHT ? Ui.withAlpha(Ui.ACCENT, 0.22f) : Ui.SURFACE2);
        iconBox.setBackground(iconBg);
        Ui.IconView people = new Ui.IconView(c, Ui.iconPeople(), Ui.NIGHT ? Ui.ACCENT_SOFT : Ui.INK_SOFT, 1.7f);
        people.setLayoutParams(new FrameLayout.LayoutParams(Ui.dp(c, 20), Ui.dp(c, 20), Gravity.CENTER));
        iconBox.addView(people);
        card.addView(iconBox, new LinearLayout.LayoutParams(Ui.dp(c, 38), Ui.dp(c, 38)));

        LinearLayout textBox = new LinearLayout(c);
        textBox.setOrientation(LinearLayout.VERTICAL);
        textBox.setPadding(Ui.dp(c, 12), 0, 0, 0);
        TextView label = Ui.text(c, "Live Visitors", 13.5f, Ui.INK, true);
        textBox.addView(label);
        LinearLayout dotRow = new LinearLayout(c);
        dotRow.setOrientation(LinearLayout.HORIZONTAL);
        dotRow.setGravity(Gravity.CENTER_VERTICAL);
        visitorsDot = new View(c);
        GradientDrawable dotBg = new GradientDrawable();
        dotBg.setShape(GradientDrawable.OVAL);
        dotBg.setColor(Ui.DOT_OFF);
        visitorsDotBg = dotBg;
        visitorsDot.setBackground(dotBg);
        dotRow.addView(visitorsDot, new LinearLayout.LayoutParams(Ui.dp(c, 6), Ui.dp(c, 6)));
        LinearLayout.LayoutParams dlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        dlp.leftMargin = Ui.dp(c, 5);
        visitorsCount = Ui.text(c, "0", 12.5f, Ui.INK_FAINT, true);
        dotRow.addView(visitorsCount, dlp);
        LinearLayout.LayoutParams drlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        drlp.topMargin = Ui.dp(c, 3);
        textBox.addView(dotRow, drlp);
        card.addView(textBox, new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        // small area sparkline at the right edge
        Ui.Spark spark = new Ui.Spark(c);
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(Ui.dp(c, 46), Ui.dp(c, 22));
        slp.rightMargin = Ui.dp(c, 6);
        card.addView(spark, slp);

        Ui.IconView chev = new Ui.IconView(c, Ui.iconChevron(), Ui.INK_FAINT, 2f);
        card.addView(chev, new LinearLayout.LayoutParams(Ui.dp(c, 16), Ui.dp(c, 16)));

        card.setOnClickListener(v -> {
            Haptics.soft();
            showVisitorsDialog();
        });
        Ui.press(card);
        visitorsCardRef = card;
        return card;
    }

    /** Floating bottom navigation — rounded bar with labelled items (Reconnect ·
     *  Security · App info) and a purple floating FAB (Live Visitors) in the
     *  middle. Every original action is preserved. */
    private View buildBottomNav() {
        Context c = this;
        FrameLayout container = new FrameLayout(c);

        LinearLayout pill = new LinearLayout(c);
        pill.setOrientation(LinearLayout.HORIZONTAL);
        pill.setGravity(Gravity.CENTER_VERTICAL);
        pill.setPadding(Ui.dp(c, 8), Ui.dp(c, 8), Ui.dp(c, 8), Ui.dp(c, 8));
        if (Ui.NIGHT) {
            pill.setBackground(sectionSurface(28));
        } else {
            GradientDrawable bg = new GradientDrawable();
            bg.setColor(Ui.SURFACE);
            bg.setCornerRadius(Ui.dp(c, 28));
            bg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.HAIR);
            pill.setBackground(bg);
        }
        // v5.6: deeper float — the nav reads as a physical object above the feed
        try { pill.setElevation(Ui.dp(c, 14)); } catch (Throwable ignored) {}

        pill.addView(navBtn(c, Ui.iconRefresh(), "Reconnect", "Reconnect now", () -> {
            Intent i = new Intent(this, AdminService.class);
            i.setAction(AdminService.ACTION_RECONNECT);
            startCommandService(i);
            app.toast("Reconnecting", "Attempting immediate reconnect", "info");
        }, true));
        pill.addView(navBtn(c, Ui.iconShield(), "Security", "Battery optimization", () ->
                requestIgnoreBatteryOptimizations(), false));
        pill.addView(navBtn(c, Ui.iconInfo(), "Info", "App info", () -> {
            try {
                startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.fromParts("package", getPackageName(), null)));
            } catch (Throwable ignored) {}
        }, false));

        // FAB — purple gradient circle floating over the bar's centre
        FrameLayout fab = new FrameLayout(c);
        GradientDrawable fabBg = Ui.NIGHT ? Ui.accentGradient(c, 26) : new GradientDrawable();
        if (!Ui.NIGHT) {
            fabBg.setShape(GradientDrawable.OVAL);
            fabBg.setColor(Ui.INK);
        }
        fab.setBackground(Ui.ripple(fabBg, Ui.ON_INK));
        try { fab.setElevation(Ui.dp(c, 16)); } catch (Throwable ignored) {}
        Ui.IconView fabIcon = new Ui.IconView(c, Ui.iconPeople(), Color.WHITE, 1.9f);
        fabIcon.setLayoutParams(new FrameLayout.LayoutParams(Ui.dp(c, 22), Ui.dp(c, 22), Gravity.CENTER));
        fab.addView(fabIcon);
        fab.setContentDescription("Live visitors");
        fab.setOnClickListener(v -> {
            Haptics.click();
            showVisitorsDialog();
        });
        Ui.press(fab);

        int pillH = Ui.dp(c, 70);          // 8 + 40 icon + 3 + label + 8
        int fabH = Ui.dp(c, 52);
        int rise = Ui.dp(c, 20);           // how far the FAB floats above the bar
        FrameLayout.LayoutParams clp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, pillH + rise);
        FrameLayout.LayoutParams plp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        container.addView(pill, plp);
        FrameLayout.LayoutParams flp = new FrameLayout.LayoutParams(fabH, fabH, Gravity.TOP | Gravity.CENTER_HORIZONTAL);
        container.addView(fab, flp);
        container.setClipChildren(false);

        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        lp.bottomMargin = Ui.dp(c, 18);
        container.setLayoutParams(lp);
        return container;
    }

    private View navBtn(Context c, android.graphics.Path icon, String label, String desc, Runnable action, boolean primary) {
        int size = Ui.dp(c, 40);
        LinearLayout col = new LinearLayout(c);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER_HORIZONTAL);
        FrameLayout btn = new FrameLayout(c);
        GradientDrawable bg = new GradientDrawable();
        if (primary && Ui.NIGHT) {
            bg = Ui.accentGradient(c, size / 2f);
        } else {
            bg.setShape(GradientDrawable.OVAL);
            bg.setColor(primary ? Ui.INK : (Ui.NIGHT ? Ui.withAlpha(Ui.ACCENT, 0.10f) : Ui.SURFACE2));
        }
        btn.setBackground(Ui.ripple(bg, Ui.INK));
        btn.setOnClickListener(v -> {
            Haptics.click();
            action.run();
        });
        Ui.press(btn);
        btn.setContentDescription(desc);
        int iconColor = primary ? Color.WHITE : (Ui.NIGHT ? Ui.ACCENT_SOFT : Ui.INK_SOFT);
        Ui.IconView ic = new Ui.IconView(c, icon, iconColor, 1.9f);
        FrameLayout.LayoutParams ilp = new FrameLayout.LayoutParams(Ui.dp(c, 19), Ui.dp(c, 19), Gravity.CENTER);
        ic.setLayoutParams(ilp);
        btn.addView(ic);
        col.addView(btn, new LinearLayout.LayoutParams(size, size));
        TextView l = Ui.text(c, label, 7.5f,
                primary ? (Ui.NIGHT ? Ui.ACCENT_SOFT : Ui.INK) : Ui.INK_SOFT, true);
        l.setAllCaps(true);
        l.setLetterSpacing(0.08f);
        LinearLayout.LayoutParams llp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        llp.topMargin = Ui.dp(c, 3);
        col.addView(l, llp);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.leftMargin = Ui.dp(c, 5);
        lp.rightMargin = Ui.dp(c, 5);
        col.setLayoutParams(lp);
        return col;
    }

    // ── Rendering ───────────────────────────────────────────────────────────

    private void renderAll() {
        // v5.2: each render stage is independent — one bad stage can no longer
        // starve the others (previously a renderHeader NPE skipped the feed).
        try {
            renderHeader();
        } catch (Throwable t) {
            CrashGuard.note("render-header", t);
        }
        try {
            renderStats();
        } catch (Throwable t) {
            CrashGuard.note("render-stats", t);
        }
        try {
            renderFeed(true);
        } catch (Throwable t) {
            CrashGuard.note("render-feed", t);
        }
        // v5.5 — re-verify the layout after every full render (marks fire only
        // on change; enforcement acts only on violations) + state snapshot
        scheduleLayoutGuard(250);
        auditState();
        if (!renderedOnce) {
            // v5.3 gold breadcrumb — narrates the exact state after the first
            // render: how many entries existed and whether the feed actually
            // got visible children. Makes any blank-screen report one-shot
            // diagnosable.
            renderedOnce = true;
            try {
                CrashGuard.mark("first-render: entries="
                        + (app == null ? "?" : app.snapshotEntries().size())
                        + " feedChildren=" + (cardList == null ? "?" : cardList.getChildCount())
                        + (uiFailures.length() > 0 ? " uiFailed=" + uiFailures.toString().trim() : ""));
            } catch (Throwable ignored) {
            }
        }
    }

    private void renderHeader() {
        // v5.2: fully null-safe — renders whichever parts of the UI exist and
        // silently skips missing ones (emergency UI / partial build) instead
        // of throwing NPE on every status tick.
        AppState a = app;
        if (a == null) return;
        boolean connected = a.isConnected();
        int barOn, barOff;
        if (statusPillBg != null && statusPillText != null && statusDot != null) {
            if (connected) {
                // day: inverted black pill (signature); night: purple-tinted pill
                if (Ui.NIGHT) {
                    statusPillBg.setColor(Ui.withAlpha(Ui.ACCENT, 0.22f));
                    statusPillBg.setStroke(Math.max(1, Ui.dp(this, 0.9f)), Ui.withAlpha(Ui.ACCENT, 0.55f));
                    statusPillText.setTextColor(Ui.ACCENT_SOFT);
                } else {
                    statusPillBg.setColor(Ui.INK);
                    statusPillBg.setStroke(0, 0);
                    statusPillText.setTextColor(Ui.ON_INK);
                }
                statusPillText.setText("LIVE");
                if (statusDotBg != null) statusDotBg.setColor(Ui.GREEN);
                barOn = Ui.NIGHT ? Ui.ACCENT_SOFT : Ui.ON_INK;
                barOff = Ui.withAlpha(barOn, 0.32f);
            } else if (a.getReconnectAttempt() > 0) {
                statusPillBg.setColor(0x00000000);
                statusPillBg.setStroke(Math.max(1, Ui.dp(this, 0.9f)), Ui.withAlpha(Ui.AMBER, 0.45f));
                statusPillText.setText("RETRY " + a.getReconnectAttempt());
                statusPillText.setTextColor(Ui.AMBER);
                if (statusDotBg != null) statusDotBg.setColor(Ui.AMBER);
                barOn = Ui.INK;
                barOff = Ui.BAR_OFF;
            } else {
                statusPillBg.setColor(0x00000000);
                statusPillBg.setStroke(Math.max(1, Ui.dp(this, 0.9f)), Ui.HAIR);
                statusPillText.setText("OFFLINE");
                statusPillText.setTextColor(Ui.INK_SOFT);
                if (statusDotBg != null) statusDotBg.setColor(Ui.DOT_OFF);
                barOn = Ui.INK;
                barOff = Ui.BAR_OFF;
            }
        } else {
            barOn = Ui.INK;
            barOff = Ui.BAR_OFF;
        }
        if (logoDotRef != null) {
            logoDotRef.setColor(connected ? Ui.GREEN : (a.getReconnectAttempt() > 0 ? Ui.AMBER : Ui.DOT_OFF));
        }

        boolean out = a.isStockOut();
        if (stockBtn != null) {
            stockBtn.setText(out ? "STOCK OUT" : "IN STOCK");
            stockBtn.setTextColor(out ? Ui.RED : Ui.INK);
            stockBtn.setCompoundDrawablesWithIntrinsicBounds(makeDot(this, out ? Ui.RED : Ui.GREEN, 6), null, null, null);
        }
        if (stockBg != null) {
            stockBg.setColor(out ? Ui.withAlpha(Ui.RED, 0.07f) : Ui.SURFACE);
            stockBg.setStroke(Math.max(1, Ui.dp(this, 0.75f)), out ? Ui.withAlpha(Ui.RED, 0.35f) : Ui.HAIR);
        }

        int lvl = a.getSoundLevel();
        if (soundBtn != null) {
            soundBtn.setText(soundLabel(lvl));
            soundBtn.setTextColor(lvl == 0 ? Ui.INK_FAINT : Ui.INK);
        }
        if (soundIcon != null) soundIcon.setColor(lvl == 0 ? Ui.INK_FAINT : Ui.INK_SOFT);

        // connection quality (bars inside the LIVE pill)
        long ms = AppState.getLastLatencyMs();
        int bars = !connected ? 0 : (ms <= 0 ? 3 : ms < 900 ? 4 : ms < 2500 ? 3 : ms < 6000 ? 2 : 1);
        for (int i = 0; i < 4; i++) {
            View bar = signalBars[i];
            if (bar == null) continue;
            android.graphics.drawable.Drawable bd = bar.getBackground();
            if (bd instanceof GradientDrawable) {
                ((GradientDrawable) bd).setColor(i < bars ? barOn : barOff);
            }
        }
        if (latencyText != null) {
            latencyText.setText(connected ? (ms > 0 ? Ui.formatLatency(ms) : "live") : "offline");
            latencyText.setTextColor(connected ? Ui.INK_SOFT : Ui.INK_FAINT);
        }

        if (emptyStatusText != null) {
            emptyStatusText.setText(connected ? "Waiting for incoming data…" : "Connecting to backend…");
        }
        if (visitorsCount != null && visitorsDotBg != null) {
            int vc = a.visitorCount();
            visitorsCount.setText(String.valueOf(vc));
            visitorsCount.setTextColor(vc > 0 ? Ui.INK : Ui.INK_FAINT);
            visitorsDotBg.setColor(vc > 0 ? Ui.GREEN : Ui.DOT_OFF);
        }
        // v5.3 — keep the header diagnostics chip in sync (visible ⇔ a
        // report exists, incl. failures from this very session)
        if (diagChip != null) {
            try {
                diagChip.setVisibility(CrashGuard.hasReport(this) || uiFailures.length() > 0
                        ? View.VISIBLE : View.GONE);
            } catch (Throwable ignored) {
            }
        }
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
        if (app == null || statPending == null || statOtp == null || statApproved == null
                || statRejected == null || statTotal == null) return;
        statPending.setText(String.valueOf(app.pendingCount()));
        statOtp.setText(String.valueOf(app.otpCount()));
        statApproved.setText(String.valueOf(app.approvedCount()));
        statRejected.setText(String.valueOf(app.rejectedCount()));
        statTotal.setText(String.valueOf(app.snapshotEntries().size()));
    }

    private void renderFeed(boolean full) {
        if (cardList == null || app == null) return;
        if (full) {
            cardList.removeAllViews();
            cardViews.clear();
            List<AppState.Entry> entries = app.snapshotEntries();
            if (entries.isEmpty()) {
                ensureEmptyState();
                cardList.addView(emptyState);
            } else {
                int shown = Math.min(entries.size(), feedLimit);
                int failed = 0;
                for (int i = 0; i < shown; i++) {
                    AppState.Entry e = entries.get(i);
                    // v5.3: per-card guard — one bad card can no longer abort
                    // the whole feed render (which left a fully blank middle)
                    try {
                        CardItemView v = new CardItemView(this, app, this);
                        v.setTag(e.sessionId);
                        v.bind(e);
                        cardViews.put(e.sessionId, v);
                        cardList.addView(v);
                    } catch (Throwable t) {
                        failed++;
                        CrashGuard.note("card-build", t);
                    }
                }
                if (entries.size() > shown) {
                    try {
                        cardList.addView(buildShowAllRow(entries.size()));
                    } catch (Throwable t) {
                        CrashGuard.note("showall-row", t);
                    }
                }
                if (failed > 0) {
                    CrashGuard.mark("feed-render: " + failed + "/" + shown + " cards failed");
                    try {
                        cardList.addView(buildDiagRow(failed + " CARD" + (failed > 1 ? "S" : "")
                                + " COULD NOT RENDER — TAP FOR REPORT"));
                    } catch (Throwable ignored) {
                    }
                }
                // v5.3 never-blank guarantee: if nothing at all ended up in
                // the feed, show the empty state instead of dead white space
                if (cardList.getChildCount() == 0) {
                    CrashGuard.mark("feed-render: EMPTY after render (entries=" + entries.size() + ")");
                    ensureEmptyState();
                    cardList.addView(emptyState);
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
        // v5.3: banner refresh on every full/incremental pass (idempotent —
        // guarded by parent != null inside)
        try {
            maybeShowCrashBanner();
        } catch (Throwable ignored) {
        }
    }

    /** v5.3 — visible amber row for render failures; opens the report. */
    private View buildDiagRow(String label) {
        Context c = this;
        TextView row = Ui.text(c, label, 10.5f, Ui.AMBER, true);
        row.setAllCaps(true);
        row.setLetterSpacing(0.06f);
        row.setGravity(Gravity.CENTER);
        row.setMinHeight(Ui.dp(c, 40));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.withAlpha(Ui.AMBER, 0.08f));
        bg.setCornerRadius(Ui.dp(c, Ui.RADIUS_CHIP));
        bg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.withAlpha(Ui.AMBER, 0.35f));
        row.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, Ui.dp(c, 40));
        lp.bottomMargin = Ui.dp(c, 12);
        row.setLayoutParams(lp);
        row.setOnClickListener(v -> {
            Haptics.click();
            showCrashReportDialog();
        });
        Ui.press(row);
        return row;
    }

    // ── v5.1: scalability + diagnostics helpers ─────────────────────────────

    /**
     * Coalesce rapid full-rebuild requests (entries-history bursts, deletes).
     * A burst of N rebuild requests within 120 ms becomes ONE rebuild —
     * keeps the main thread free and eliminates reconnect-time jank.
     */
    private void scheduleFullRebuild() {
        if (fullRebuildPending || cardList == null) return;
        fullRebuildPending = true;
        cardList.postDelayed(() -> {
            fullRebuildPending = false;
            try {
                renderFeed(true);
                renderStats();
                renderHeader();
            } catch (Throwable t) {
                CrashGuard.note("feed-rebuild", t);
            }
        }, 120);
    }

    /** "SHOW ALL N" expander row at the bottom of a capped feed. */
    private View buildShowAllRow(int total) {
        Context c = this;
        TextView row = Ui.text(c, "SHOW ALL " + total, 10.5f, Ui.INK, true);
        row.setAllCaps(true);
        row.setLetterSpacing(0.10f);
        row.setGravity(Gravity.CENTER);
        row.setMinHeight(Ui.dp(c, 42));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.SURFACE);
        bg.setCornerRadius(Ui.dp(c, Ui.RADIUS_CARD));
        bg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.HAIR);
        row.setBackground(Ui.ripple(bg, Ui.INK));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, Ui.dp(c, 42));
        lp.bottomMargin = Ui.dp(c, 12);
        row.setLayoutParams(lp);
        row.setOnClickListener(v -> {
            Haptics.click();
            feedLimit = Integer.MAX_VALUE;
            try {
                renderFeed(true);
            } catch (Throwable t) {
                CrashGuard.note("feed-expand", t);
            }
        });
        Ui.press(row);
        return row;
    }

    /** Local dp helper that cannot fail (used by the emergency UI only). */
    private int edp(float v) {
        try {
            return (int) (v * getResources().getDisplayMetrics().density);
        } catch (Throwable t) {
            return (int) v;
        }
    }

    /**
     * Absolute fallback UI if the premium UI could not be built. Only
     * cannot-fail APIs (plain views, literal colors, no design-system
     * dependencies) so the app is ALWAYS openable and the feed still works.
     * v5.6: colors follow the active theme when the design system is readable
     * (literal light values remain as the hard fallback).
     */
    private void buildEmergencyUi() {
        int cBg = 0xFFF4F4F6, cInk = 0xFF000000, cSoft = 0xFF8E8E93, cHair = 0xFFE3E3E8, cOnInk = 0xFFFFFFFF;
        try {
            cBg = Ui.BG; cInk = Ui.INK; cSoft = Ui.INK_SOFT; cHair = Ui.HAIR; cOnInk = Ui.ON_INK;
        } catch (Throwable ignored) {
        }
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(edp(24), edp(72), edp(24), edp(16));
        root.setBackgroundColor(cBg);
        // v5.4 — audit refs: the emergency UI is a simple vertical column; the
        // premium-only repairs must not try to "fix" it.
        rootRef = null;
        columnRef = root;
        headerRef = null;
        statsCardRef = null;
        visitorsCardRef = null;

        TextView title = new TextView(this);
        title.setText("mylove");
        title.setTextSize(26);
        title.setTextColor(cInk);
        root.addView(title);

        emptyStatusText = new TextView(this);
        emptyStatusText.setText("Safe mode — full interface could not load");
        emptyStatusText.setTextSize(12);
        emptyStatusText.setTextColor(cSoft);
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        slp.topMargin = 0;
        root.addView(emptyStatusText, slp);

        feedScroll = new ScrollView(this);
        cardList = new LinearLayout(this);
        cardList.setOrientation(LinearLayout.VERTICAL);
        cardList.setPadding(0, edp(16), 0, edp(96));
        feedScroll.addView(cardList, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        LinearLayout.LayoutParams sclp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f);
        feedScroll.setLayoutParams(sclp);
        root.addView(feedScroll);

        TextView reconnect = new TextView(this);
        reconnect.setText("RECONNECT");
        reconnect.setGravity(Gravity.CENTER);
        reconnect.setMinHeight(edp(46));
        reconnect.setPadding(edp(20), 0, edp(20), 0);
        reconnect.setTextColor(cOnInk);
        GradientDrawable rbg = new GradientDrawable();
        rbg.setColor(cInk);
        rbg.setCornerRadius(edp(23));
        reconnect.setBackground(rbg);
        reconnect.setOnClickListener(v -> {
            Intent i = new Intent(this, AdminService.class);
            i.setAction(AdminService.ACTION_RECONNECT);
            startCommandService(i);
        });
        root.addView(reconnect, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, edp(46)));

        // v5.3 — the emergency UI explains itself: one tap to the full report
        TextView viewReport = new TextView(this);
        viewReport.setText("VIEW ISSUE REPORT");
        viewReport.setAllCaps(true);
        viewReport.setGravity(Gravity.CENTER);
        viewReport.setMinHeight(edp(40));
        viewReport.setPadding(edp(20), 0, edp(20), 0);
        viewReport.setTextSize(11);
        viewReport.setTextColor(cSoft);
        GradientDrawable vrb = new GradientDrawable();
        vrb.setColor(0x00000000);
        vrb.setCornerRadius(edp(20));
        vrb.setStroke(Math.max(1, edp(1)), cHair);
        viewReport.setBackground(vrb);
        viewReport.setOnClickListener(v -> {
            try {
                showCrashReportDialog();
            } catch (Throwable ignored) {
            }
        });
        LinearLayout.LayoutParams vrlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, edp(40));
        vrlp.topMargin = edp(10);
        root.addView(viewReport, vrlp);

        setContentView(root);
    }

    // ── v5.1: crash report banner + viewer ──────────────────────────────────

    /** Show a dismissible banner at the top of the feed when a report exists. */
    private void maybeShowCrashBanner() {
        if (!CrashGuard.hasReport(this)) return;
        if (crashBanner != null && crashBanner.getParent() != null) return;
        if (cardList == null) return;
        Context c = this;
        crashBanner = new LinearLayout(c);
        crashBanner.setOrientation(LinearLayout.HORIZONTAL);
        crashBanner.setGravity(Gravity.CENTER_VERTICAL);
        crashBanner.setPadding(Ui.dp(c, 14), Ui.dp(c, 11), Ui.dp(c, 14), Ui.dp(c, 11));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.INK);
        bg.setCornerRadius(Ui.dp(c, Ui.RADIUS_CHIP));
        crashBanner.setBackground(bg);

        TextView label = Ui.text(c, "Issue report captured — tap to view", 9.5f, Ui.ON_INK, true);
        label.setAllCaps(true);
        label.setLetterSpacing(0.08f);
        crashBanner.addView(label, new LinearLayout.LayoutParams(
                0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        Ui.IconView close = new Ui.IconView(c, Ui.iconClose(), Ui.withAlpha(Ui.ON_INK, 0.6f), 2f);
        crashBanner.addView(close, new LinearLayout.LayoutParams(Ui.dp(c, 14), Ui.dp(c, 14)));
        close.setOnClickListener(v -> {
            Haptics.tick();
            CrashGuard.clearReport(this);
            try {
                ViewGroup p = (ViewGroup) crashBanner.getParent();
                if (p != null) p.removeView(crashBanner);
            } catch (Throwable ignored) {}
        });

        crashBanner.setOnClickListener(v -> {
            Haptics.click();
            showCrashReportDialog();
        });
        Ui.press(crashBanner);

        cardList.addView(crashBanner, 0);
    }

    /** Bottom sheet with the captured report + COPY button (no adb needed). */
    private void showCrashReportDialog() {
        Context c = this;
        final String report = CrashGuard.readReport(this);
        Dialog d = new Dialog(c);
        LinearLayout box = sheetBox(c);

        TextView title = Ui.display(c, "Issue Report", 19, Ui.INK);
        box.addView(title);
        TextView sub = Ui.text(c, "Copy this and send it to support", 11, Ui.INK_SOFT, false);
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        slp.topMargin = Ui.dp(c, 3);
        slp.bottomMargin = Ui.dp(c, 12);
        box.addView(sub, slp);

        ScrollView scroll = new ScrollView(c);
        TextView body = Ui.mono(c, report == null ? "(no report)" : report, 10.5f, Ui.INK, false);
        scroll.addView(body);
        box.addView(scroll, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                (int) (getResources().getDisplayMetrics().heightPixels * 0.5)));

        TextView copy = Ui.text(c, "COPY REPORT", 10.5f, Ui.ON_INK, true);
        copy.setAllCaps(true);
        copy.setLetterSpacing(0.08f);
        copy.setGravity(Gravity.CENTER);
        copy.setMinHeight(Ui.dp(c, 42));
        copy.setPadding(Ui.dp(c, 18), 0, Ui.dp(c, 18), 0);
        GradientDrawable cbg = new GradientDrawable();
        cbg.setColor(Ui.INK);
        cbg.setCornerRadius(Ui.dp(c, 21));
        copy.setBackground(Ui.ripple(cbg, Ui.INK));
        LinearLayout.LayoutParams clp2 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, Ui.dp(c, 42));
        clp2.topMargin = Ui.dp(c, 10);
        box.addView(copy, clp2);
        copy.setOnClickListener(v -> {
            Haptics.tick();
            try {
                android.content.ClipboardManager cm = (android.content.ClipboardManager)
                        getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm != null) cm.setPrimaryClip(android.content.ClipData.newPlainText(
                        "mylove report", report == null ? "" : report));
            } catch (Throwable ignored) {}
            d.dismiss();
        });

        d.setContentView(box);
        styleSheet(d);
        d.show();
    }

    private void ensureEmptyState() {
        if (emptyState != null) return;
        Context c = this;
        emptyState = new LinearLayout(c);
        emptyState.setOrientation(LinearLayout.VERTICAL);
        emptyState.setGravity(Gravity.CENTER_HORIZONTAL);
        emptyState.setPadding(0, Ui.dp(c, 84), 0, 0);

        TextView mark = Ui.display(c, "m", 26, Ui.INK_FAINT);
        mark.setGravity(Gravity.CENTER);
        GradientDrawable markBg = new GradientDrawable();
        markBg.setShape(GradientDrawable.OVAL);
        markBg.setColor(Ui.SURFACE);
        markBg.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.HAIR);
        mark.setBackground(markBg);
        emptyState.addView(mark, new LinearLayout.LayoutParams(Ui.dp(c, 68), Ui.dp(c, 68)));

        TextView t1 = Ui.text(c, "No card submissions yet", 15, Ui.INK, true);
        LinearLayout.LayoutParams p1 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        p1.topMargin = Ui.dp(c, 14);
        emptyState.addView(t1, p1);
        // v5.4: initialize with a real message — previously this started as ""
        // and stayed blank until the NEXT renderHeader pass, so a first-open
        // empty state showed a title with a missing subtitle.
        TextView t2 = Ui.text(c, "Connecting to backend…", 11.5f, Ui.INK_SOFT, false);
        LinearLayout.LayoutParams p2 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        p2.topMargin = Ui.dp(c, 5);
        emptyState.addView(t2, p2);
        emptyStatusText = t2;
        emptyState.setTag("empty");
    }

    // ── AppState.Listener ───────────────────────────────────────────────────

    @Override
    public void onEntriesChanged(String sessionId) {
        runOnUiThread(() -> {
            try {
                // v5.4: throttled feed telemetry — proves in the report whether
                // live data ever arrived (and when it stopped).
                long now = android.os.SystemClock.elapsedRealtime();
                if (now - lastEntryMark > 15000L) {
                    lastEntryMark = now;
                    try {
                        CrashGuard.mark("entries: total=" + (app == null ? "?" : app.snapshotEntries().size())
                                + " visitors=" + (app == null ? "?" : app.visitorCount()));
                    } catch (Throwable ignored) {
                    }
                }
                if (sessionId == null || cardList == null) {
                    scheduleFullRebuild();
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
                        // new card — insert at top with a soft rise + fade (v5.6 polish)
                        v = new CardItemView(this, app, this);
                        v.setTag(sessionId);
                        v.bind(e);
                        cardViews.put(sessionId, v);
                        if (emptyState != null && emptyState.getParent() == cardList) cardList.removeView(emptyState);
                        cardList.addView(v, 0);
                        try {
                            android.view.animation.AnimationSet set =
                                    new android.view.animation.AnimationSet(true);
                            TranslateAnimation slide = new TranslateAnimation(0, 0, Ui.dp(this, 22), 0);
                            slide.setDuration(260);
                            AlphaAnimation fadeIn = new AlphaAnimation(0f, 1f);
                            fadeIn.setDuration(260);
                            set.addAnimation(slide);
                            set.addAnimation(fadeIn);
                            set.setInterpolator(Ui.decel());
                            v.startAnimation(set);
                        } catch (Throwable ignored) {
                        }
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
            } catch (Throwable t) {
                CrashGuard.note("feed-update", t);
            }
        });
    }

    @Override
    public void onVisitorsChanged() {
        runOnUiThread(() -> {
            try {
                renderHeader();
            } catch (Throwable t) {
                CrashGuard.note("visitors-render", t);
            }
        });
    }

    @Override
    public void onStatusChanged() {
        runOnUiThread(() -> {
            try {
                // v5.4: throttled connection telemetry — every connect /
                // reconnect cycle now leaves a breadcrumb in the report.
                long now = android.os.SystemClock.elapsedRealtime();
                if (now - lastStatusMark > 15000L) {
                    lastStatusMark = now;
                    try {
                        CrashGuard.mark("status: connected=" + (app == null ? "?" : app.isConnected())
                                + " attempt=" + (app == null ? "?" : app.getReconnectAttempt()));
                    } catch (Throwable ignored) {
                    }
                }
                auditState();
                renderHeader();
            } catch (Throwable t) {
                CrashGuard.note("status-render", t);
            }
        });
    }

    @Override
    public void onToast(String title, String desc, String kind) {
        runOnUiThread(() -> {
            try {
                pushToast(title, desc, kind);
            } catch (Throwable t) {
                CrashGuard.note("toast-render", t);
            }
        });
    }

    // ── In-app toasts (inverted black capsule — mirrors web toasts) ─────────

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
        int pad = Ui.dp(c, 14);
        card.setPadding(pad, Ui.dp(c, 11), pad, Ui.dp(c, 11));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.INK);
        bg.setCornerRadius(Ui.dp(c, 16));
        card.setBackground(bg);

        // accent tick on the left edge of content
        TextView t = Ui.text(c, title, 12.5f, Ui.ON_INK, true);
        t.setPadding(Ui.dp(c, 10), 0, 0, 0);
        t.setCompoundDrawablesWithIntrinsicBounds(makeDot(c, accent, 6), null, null, null);
        t.setCompoundDrawablePadding(Ui.dp(c, 8));
        card.addView(t);
        TextView d = Ui.text(c, desc, 10.5f, Ui.withAlpha(Ui.ON_INK, 0.62f), false);
        LinearLayout.LayoutParams dlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        dlp.topMargin = Ui.dp(c, 3);
        dlp.leftMargin = Ui.dp(c, 24);
        d.setSingleLine(false);
        d.setMaxLines(3);
        card.addView(d, dlp);

        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.topMargin = Ui.dp(c, 8);
        toastBox.addView(card, 0, lp);

        TranslateAnimation slide = new TranslateAnimation(Ui.dp(c, 40), 0, 0, 0);
        slide.setDuration(300);
        slide.setInterpolator(Ui.decel());
        card.startAnimation(slide);

        card.postDelayed(() -> {
            card.animate().alpha(0f).translationX(Ui.dp(this, 60)).setDuration(220).start();
            card.postDelayed(() -> {
                try { toastBox.removeView(card); } catch (Throwable ignored) {}
            }, 240);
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

    // ── Bottom sheets ───────────────────────────────────────────────────────

    /** White sheet container with rounded top + grabber handle. */
    private LinearLayout sheetBox(Context c) {
        LinearLayout box = new LinearLayout(c);
        box.setOrientation(LinearLayout.VERTICAL);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.SURFACE);
        float r = Ui.dp(c, Ui.RADIUS_SHEET);
        bg.setCornerRadii(new float[]{r, r, r, r, 0, 0, 0, 0});
        box.setBackground(bg);
        box.setPadding(Ui.dp(c, 18), Ui.dp(c, 8), Ui.dp(c, 18), Ui.dp(c, 26));

        View grabber = new View(c);
        GradientDrawable gbg = new GradientDrawable();
        gbg.setColor(Ui.GRABBER);
        gbg.setCornerRadius(Ui.dp(c, 2));
        grabber.setBackground(gbg);
        LinearLayout.LayoutParams glp = new LinearLayout.LayoutParams(Ui.dp(c, 36), Ui.dp(c, 4));
        glp.gravity = Gravity.CENTER_HORIZONTAL;
        glp.bottomMargin = Ui.dp(c, 10);
        grabber.setLayoutParams(glp);
        box.addView(grabber);
        return box;
    }

    private void styleSheet(Dialog d) {
        try {
            Window w = d.getWindow();
            w.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.gravity = Gravity.BOTTOM;
            lp.width = WindowManager.LayoutParams.MATCH_PARENT;
            lp.dimAmount = 0.38f; // v5.6: deeper scrim — sheets read as overlays
            lp.windowAnimations = R.style.SheetAnim;
            w.setAttributes(lp);
        } catch (Throwable ignored) {}
    }

    // ── OTP page picker sheet (mirrors the web's "Choose OTP Page") ─────────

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
        LinearLayout box = sheetBox(c);

        TextView title = Ui.display(c, "Choose OTP Page", 19, Ui.INK);
        box.addView(title);
        TextView sub = Ui.text(c, "Select which screen to show", 11, Ui.INK_SOFT, false);
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        slp.topMargin = Ui.dp(c, 3);
        slp.bottomMargin = Ui.dp(c, 12);
        box.addView(sub, slp);

        ScrollView scroll = new ScrollView(c);
        scroll.setVerticalScrollBarEnabled(false);
        LinearLayout list = new LinearLayout(c);
        list.setOrientation(LinearLayout.VERTICAL);
        for (final String[] page : OTP_PAGES) {
            LinearLayout row = new LinearLayout(c);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(Ui.dp(c, 12), Ui.dp(c, 11), Ui.dp(c, 12), Ui.dp(c, 11));
            GradientDrawable rb = new GradientDrawable();
            rb.setColor(Ui.SURFACE2);
            rb.setCornerRadius(Ui.dp(c, Ui.RADIUS_CHIP));
            row.setBackground(Ui.ripple(rb, Ui.INK));

            TextView letter = Ui.display(c, page[0], 13, Ui.ON_INK);
            letter.setGravity(Gravity.CENTER);
            GradientDrawable lb = new GradientDrawable();
            lb.setShape(GradientDrawable.OVAL);
            lb.setColor(Ui.INK);
            letter.setBackground(lb);
            row.addView(letter, new LinearLayout.LayoutParams(Ui.dp(c, 34), Ui.dp(c, 34)));

            LinearLayout textBox = new LinearLayout(c);
            textBox.setOrientation(LinearLayout.VERTICAL);
            LinearLayout.LayoutParams tlp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            tlp.leftMargin = Ui.dp(c, 12);
            TextView t1 = Ui.text(c, page[1], 13.5f, Ui.INK, true);
            textBox.addView(t1);
            TextView t2 = Ui.text(c, page[2], 10, Ui.INK_SOFT, false);
            LinearLayout.LayoutParams t2lp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            t2lp.topMargin = Ui.dp(c, 2);
            textBox.addView(t2, t2lp);
            row.addView(textBox, tlp);

            Ui.IconView chev = new Ui.IconView(c, Ui.iconChevron(), Ui.INK_FAINT, 2f);
            row.addView(chev, new LinearLayout.LayoutParams(Ui.dp(c, 15), Ui.dp(c, 15)));

            row.setOnClickListener(v -> {
                Haptics.click();
                // v5.7: report the real emit result — previously this always
                // claimed "OTP page shown" even when the socket was down and
                // nothing was sent, which made offline failures look like the
                // OTP command was "not working".
                boolean ok = app.emitDecision(page[3], sessionId);
                app.toast(otpToastTitle(page[3]),
                        whoFor(sessionId) + (ok ? " — OTP page shown" : " — OFFLINE, not sent"), "otp");
                Sound.otp(Sound.levelToVolume(app.getSoundLevel()));
                d.dismiss();
            });
            Ui.press(row);
            LinearLayout.LayoutParams rlp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            rlp.bottomMargin = Ui.dp(c, 7);
            list.addView(row, rlp);
        }
        scroll.addView(list);
        box.addView(scroll, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                (int) (getResources().getDisplayMetrics().heightPixels * 0.52)));

        d.setContentView(box);
        styleSheet(d);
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

    // ── Visitors sheet ──────────────────────────────────────────────────────

    private void showVisitorsDialog() {
        Context c = this;
        List<AppState.Visitor> visitors = app.snapshotVisitors();

        Dialog d = new Dialog(c);
        LinearLayout box = sheetBox(c);

        TextView title = Ui.display(c, "Live Visitors  " + visitors.size(), 19, Ui.INK);
        LinearLayout.LayoutParams tlp0 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        tlp0.bottomMargin = Ui.dp(c, 12);
        box.addView(title, tlp0);

        if (visitors.isEmpty()) {
            TextView none = Ui.text(c, "No live visitors right now", 12.5f, Ui.INK_SOFT, false);
            none.setPadding(0, Ui.dp(c, 26), 0, Ui.dp(c, 30));
            none.setGravity(Gravity.CENTER);
            box.addView(none, new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        } else {
            ScrollView scroll = new ScrollView(c);
            scroll.setVerticalScrollBarEnabled(false);
            LinearLayout list = new LinearLayout(c);
            list.setOrientation(LinearLayout.VERTICAL);
            for (AppState.Visitor v : visitors) {
                list.addView(visitorRow(c, v));
            }
            scroll.addView(list);
            box.addView(scroll, new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    (int) (getResources().getDisplayMetrics().heightPixels * 0.55)));
        }

        d.setContentView(box);
        styleSheet(d);
        d.show();
    }

    private View visitorRow(Context c, AppState.Visitor v) {
        LinearLayout card = new LinearLayout(c);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(Ui.dp(c, 14), Ui.dp(c, 12), Ui.dp(c, 14), Ui.dp(c, 12));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Ui.SURFACE2);
        bg.setCornerRadius(Ui.dp(c, Ui.RADIUS_CHIP));
        card.setBackground(bg);

        // Row 1: flag + country + returning badge + last seen
        LinearLayout r1 = new LinearLayout(c);
        r1.setOrientation(LinearLayout.HORIZONTAL);
        r1.setGravity(Gravity.CENTER_VERTICAL);
        TextView flagCountry = Ui.text(c,
                (Ui.flagOf(v.countryCode).isEmpty() ? "" : Ui.flagOf(v.countryCode) + " ")
                        + (v.country == null || v.country.isEmpty() ? "Unknown" : v.country),
                13.5f, Ui.INK, true);
        r1.addView(flagCountry, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        if (v.isReturning) {
            TextView ret = Ui.text(c, "RETURNING", 8, Ui.AMBER, true);
            ret.setAllCaps(true);
            ret.setLetterSpacing(0.08f);
            ret.setPadding(Ui.dp(c, 8), Ui.dp(c, 3), Ui.dp(c, 8), Ui.dp(c, 3));
            GradientDrawable rb = new GradientDrawable();
            rb.setColor(Ui.withAlpha(Ui.AMBER, 0.09f));
            rb.setCornerRadius(Ui.dp(c, 8));
            rb.setStroke(Math.max(1, Ui.dp(c, 0.75f)), Ui.withAlpha(Ui.AMBER, 0.3f));
            ret.setBackground(rb);
            r1.addView(ret);
        }
        TextView ago = Ui.text(c, Ui.formatAgo(v.lastSeen), 10, Ui.INK_FAINT, false);
        LinearLayout.LayoutParams alp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        alp.leftMargin = Ui.dp(c, 8);
        r1.addView(ago, alp);
        card.addView(r1);

        // Row 2: ip + isp
        TextView ip = Ui.text(c, Ui.maskIp(v.ip) + "  ·  " + (v.isp == null ? "" : v.isp), 10.5f, Ui.INK_SOFT, false);
        LinearLayout.LayoutParams plp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        plp.topMargin = Ui.dp(c, 4);
        card.addView(ip, plp);

        // Row 3: device · browser · os
        TextView dev = Ui.text(c, (v.device == null ? "" : v.device) + " · " + (v.browser == null ? "" : v.browser)
                + " · " + (v.os == null ? "" : v.os), 10.5f, Ui.INK_SOFT, false);
        LinearLayout.LayoutParams dlp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        dlp.topMargin = Ui.dp(c, 2);
        card.addView(dev, dlp);

        LinearLayout r3 = new LinearLayout(c);
        r3.setOrientation(LinearLayout.HORIZONTAL);
        r3.setGravity(Gravity.CENTER_VERTICAL);
        TextView pageLbl = Ui.caps(c, "Page", 8, Ui.INK_FAINT);
        r3.addView(pageLbl);
        TextView page = Ui.text(c, "  " + (v.page == null || v.page.isEmpty() ? "—" : Ui.friendlyPage(v.page)), 11, Ui.TEAL, true);
        r3.addView(page, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        TextView first = Ui.text(c, "since " + Ui.formatTime(v.firstSeen), 10, Ui.INK_FAINT, false);
        r3.addView(first);
        LinearLayout.LayoutParams r3lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        r3lp.topMargin = Ui.dp(c, 6);
        card.addView(r3, r3lp);

        LinearLayout.LayoutParams clp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        clp.bottomMargin = Ui.dp(c, 8);
        card.setLayoutParams(clp);
        return card;
    }

    // ── Sound sheet ─────────────────────────────────────────────────────────

    private static final String[] SOUND_LABELS = {"Off", "Low", "Medium", "High", "Ultra"};

    private void showSoundDialog() {
        Context c = this;
        Dialog d = new Dialog(c);
        LinearLayout box = sheetBox(c);

        TextView title = Ui.display(c, "Alert Sound Volume", 19, Ui.INK);
        LinearLayout.LayoutParams tlp0 = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        tlp0.bottomMargin = Ui.dp(c, 12);
        box.addView(title, tlp0);

        for (int i = 0; i <= 4; i++) {
            final int level = i;
            boolean selected = app.getSoundLevel() == level;

            LinearLayout row = new LinearLayout(c);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(Ui.dp(c, 14), Ui.dp(c, 13), Ui.dp(c, 14), Ui.dp(c, 13));
            GradientDrawable rb = new GradientDrawable();
            rb.setCornerRadius(Ui.dp(c, Ui.RADIUS_CHIP));
            if (selected) {
                rb.setColor(Ui.INK); // inverted selection — signature move
            } else {
                rb.setColor(Ui.SURFACE2);
            }
            row.setBackground(Ui.ripple(rb, Ui.INK));

            // mini volume bars (0-3 filled)
            LinearLayout bars = new LinearLayout(c);
            bars.setOrientation(LinearLayout.HORIZONTAL);
            bars.setGravity(Gravity.BOTTOM);
            int[] heights = {Ui.dp(c, 4), Ui.dp(c, 7), Ui.dp(c, 10)};
            for (int b = 0; b < 3; b++) {
                View bar = new View(c);
                GradientDrawable bbg = new GradientDrawable();
                boolean on = level > 0 && b < level;
                bbg.setColor(on ? (selected ? Ui.ON_INK : Ui.INK) : (selected ? Ui.withAlpha(Ui.ON_INK, 0.25f) : Ui.BAR_OFF));
                bbg.setCornerRadius(Ui.dp(c, 1));
                bar.setBackground(bbg);
                LinearLayout.LayoutParams blp = new LinearLayout.LayoutParams(Ui.dp(c, 3), heights[b]);
                blp.rightMargin = Ui.dp(c, 2);
                bars.addView(bar, blp);
            }
            row.addView(bars);

            TextView lbl = Ui.text(c, "  " + SOUND_LABELS[i], 13,
                    selected ? Ui.ON_INK : Ui.INK, true);
            row.addView(lbl, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

            if (selected) {
                Ui.IconView check = new Ui.IconView(c, Ui.iconCheck(), Ui.ON_INK, 2f);
                row.addView(check, new LinearLayout.LayoutParams(Ui.dp(c, 16), Ui.dp(c, 16)));
            }

            row.setOnClickListener(v -> {
                Haptics.tick();
                Intent i2 = new Intent(this, AdminService.class);
                i2.setAction(AdminService.ACTION_SET_SOUND);
                i2.putExtra("soundLevel", level);
                startCommandService(i2);
                d.dismiss();
            });
            Ui.press(row);
            LinearLayout.LayoutParams rlp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            rlp.bottomMargin = Ui.dp(c, 7);
            box.addView(row, rlp);
        }

        d.setContentView(box);
        styleSheet(d);
        d.show();
    }

    // ── Helpers ─────────────────────────────────────────────────────────────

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
