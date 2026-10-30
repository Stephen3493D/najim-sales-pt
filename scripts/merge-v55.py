#!/usr/bin/env python3
"""v5.5 merge: replace the deployed build's 3-stage repairLayout with
deterministic enforcement (clamp offender + pin feed on-screen + forced
explicit layout escalation), make state audit change-only, and add render
hooks. Operates on MainActivity.java (base = deployed diag build bca27e2)."""

import sys

PATH = "/home/z/my-project/mylove-app/src/com/mylove/admin/MainActivity.java"
src = open(PATH, encoding="utf-8").read()
orig_len = len(src)

fail = []

# ── 1. Replace repairLayout (javadoc + method) with the v5.5 block ──────────
start_anchor = "    /**\n     * Escalating repair for a collapsed middle."
end_anchor = "    /**\n     * Data-path audit"
try:
    s = src.index(start_anchor)
    e = src.index(end_anchor)
except ValueError:
    fail.append("repairLayout anchors not found")
    sys.exit("\n".join(fail))

NEW_BLOCK = '''    /**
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
     * the column's real height — hdr ≤30%, stats ≤18%, vis ≤12%, feed = the
     * exact remainder. No weights, no wrap_content, nothing left to
     * mis-measure. The middle becomes visible by construction.
     */
    private void forceExplicitLayout() {
        try {
            LinearLayout col = columnRef;
            if (col == null || col.getHeight() <= 2) return;
            int colH = col.getHeight();
            int hdrH = Math.min(Math.max(h(headerRef), Ui.dp(this, 96)), colH * 30 / 100);
            int statsH = Math.min(Math.max(h(statsCardRef), Ui.dp(this, 56)), colH * 18 / 100);
            int visH = Math.min(Math.max(h(visitorsCardRef), Ui.dp(this, 48)), colH * 12 / 100);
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
            if (cardList != null && h(feedScroll) <= 2) {
                cardList.addView(buildDiagRow("UI LAYOUT ISSUE DETECTED — TAP FOR REPORT"));
            }
        } catch (Throwable t) {
            CrashGuard.note("repair-final", t);
        }
    }

'''
src = src[:s] + NEW_BLOCK + src[e:]

# ── 2. auditState → change-only + add scheduleLayoutGuard ──────────────────
OLD_AUDIT_STATE = '''    private void auditState() {
        try {
            AppState a = app;
            CrashGuard.mark("state-audit: connected=" + (a == null ? "?" : a.isConnected())
                    + " attempt=" + (a == null ? "?" : a.getReconnectAttempt())
                    + " entries=" + (a == null ? "?" : a.snapshotEntries().size())
                    + " visitors=" + (a == null ? "?" : a.visitorCount())
                    + " socket=" + (AppState.socketAlive() ? "alive" : "dead")
                    + " stockOut=" + (a == null ? "?" : a.isStockOut()));
        } catch (Throwable t) {
            CrashGuard.note("state-audit", t);
        }
    }'''
NEW_AUDIT_STATE = '''    private void auditState() {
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
    }'''
if OLD_AUDIT_STATE not in src:
    fail.append("auditState block not found verbatim")
else:
    src = src.replace(OLD_AUDIT_STATE, NEW_AUDIT_STATE, 1)

# ── 3. renderAll hook ───────────────────────────────────────────────────────
OLD_RENDER = '''        try {
            renderFeed(true);
        } catch (Throwable t) {
            CrashGuard.note("render-feed", t);
        }
        if (!renderedOnce) {'''
NEW_RENDER = '''        try {
            renderFeed(true);
        } catch (Throwable t) {
            CrashGuard.note("render-feed", t);
        }
        // v5.5 — re-verify the layout after every full render (marks fire only
        // on change; enforcement acts only on violations) + state snapshot
        scheduleLayoutGuard(250);
        auditState();
        if (!renderedOnce) {'''
if OLD_RENDER not in src:
    fail.append("renderAll anchor not found")
else:
    src = src.replace(OLD_RENDER, NEW_RENDER, 1)

# ── 4. onStatusChanged hook ─────────────────────────────────────────────────
OLD_STATUS = '''                renderHeader();
            } catch (Throwable t) {
                CrashGuard.note("status-render", t);'''
NEW_STATUS = '''                auditState();
                renderHeader();
            } catch (Throwable t) {
                CrashGuard.note("status-render", t);'''
if OLD_STATUS not in src:
    fail.append("onStatusChanged anchor not found")
else:
    src = src.replace(OLD_STATUS, NEW_STATUS, 1)

if fail:
    sys.exit("FAILED:\n" + "\n".join(fail))

open(PATH, "w", encoding="utf-8").write(src)
print(f"OK — MainActivity.java merged ({orig_len} → {len(src)} chars)")
print("repairLayout removed:", "repairLayout(" not in src)
print("enforceLayout present:", "private void enforceLayout()" in src)
print("forceExplicitLayout present:", "private void forceExplicitLayout()" in src)
print("clampSection present:", "private boolean clampSection(" in src)
print("scheduleLayoutGuard present:", "private void scheduleLayoutGuard(" in src)
print("auditState change-only:", "lastStateMark" in src)
