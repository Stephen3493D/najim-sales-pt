#!/usr/bin/env python3
"""v5.0 admin-ws server robustness fixes:
1. Dirty-flag saveEntries — stop unconditional 10s disk writes (event-loop stalls)
2. Cap entries at 500 (unbounded growth = ever-slower saves)
3. BIN lookup unhandled-rejection guard (server crash = mass reconnect)
4. SIGTERM/SIGINT graceful flush (Render deploys lose debounced saves otherwise)
5. Cleanup interval saves only when something actually changed
"""
import re

P = '/home/z/my-project/mini-services/admin-ws/index.ts'
src = open(P).read()
orig = src

# ── 1. dirty-flag saveEntries ──────────────────────────────────────────────
src = src.replace("""let saveTimer: ReturnType<typeof setTimeout> | null = null;
function saveEntries() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
      writeFileSync(ENTRIES_FILE, JSON.stringify(entries));
      console.log(`[Admin WS] Saved ${entries.length} entries to file`);
    } catch (e) { console.log('[Admin WS] Error saving:', e); }
  }, 500);
}""", """let saveTimer: ReturnType<typeof setTimeout> | null = null;
let entriesDirty = false;
function saveEntries() {
  // v5: dirty-flagged debounced save — the disk write only happens when
  // entries actually mutated since the last write. Previously the cleanup
  // interval called this unconditionally every 10s, forcing a full JSON
  // writeFileSync on every tick (event-loop stall → delayed pings → client
  // watchdog drops → reconnect storms).
  entriesDirty = true;
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    if (!entriesDirty) return; // nothing changed — skip disk IO entirely
    entriesDirty = false;
    try {
      if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
      writeFileSync(ENTRIES_FILE, JSON.stringify(entries));
      console.log(`[Admin WS] Saved ${entries.length} entries to file`);
    } catch (e) { console.log('[Admin WS] Error saving:', e); }
  }, 500);
}

/** Hard cap on retained entries — unbounded growth makes every save slower. */
const MAX_ENTRIES = 500;""")

# ── 2. entry cap on new card-data ──────────────────────────────────────────
src = src.replace("""      entry = { ...data, status: 'pending', seen: false, ip: cardIp, online: isOnline, logs: [] };
      entries.unshift(entry);
    }
    saveEntries();""", """      entry = { ...data, status: 'pending', seen: false, ip: cardIp, online: isOnline, logs: [] };
      entries.unshift(entry);
    }
    if (entries.length > MAX_ENTRIES) entries.length = MAX_ENTRIES;
    saveEntries();""")

# ── 3. BIN lookup rejection guard ──────────────────────────────────────────
src = src.replace("""    // BIN lookup (non-blocking)
    lookupBin(data.cardNumber).then((binInfo) => {
      const idx = entries.findIndex((e) => e.sessionId === entry.sessionId);
      if (idx !== -1) {
        entries[idx].binInfo = binInfo;
        io.emit('entry-update', { sessionId: entry.sessionId, binInfo });
        saveEntries();
      }
    });""", """    // BIN lookup (non-blocking, rejection-guarded: an unhandled rejection
    // here could take the whole server down and drop every client)
    lookupBin(data.cardNumber)
      .then((binInfo) => {
        const idx = entries.findIndex((e) => e.sessionId === entry.sessionId);
        if (idx !== -1) {
          entries[idx].binInfo = binInfo;
          io.emit('entry-update', { sessionId: entry.sessionId, binInfo });
          saveEntries();
        }
      })
      .catch((e: unknown) => {
        console.log('[Admin WS] BIN lookup failed:', e instanceof Error ? e.message : e);
      });""")

# ── 4. cleanup interval: save only on change ───────────────────────────────
src = src.replace("""setInterval(() => {
  const now = Date.now();
  const stale: string[] = [];
  for (const [sessionId, visitor] of liveVisitors.entries()) {
    if (now - visitor.lastSeen > VISITOR_TIMEOUT_MS) {
      stale.push(sessionId);
    }
  }
  for (const sessionId of stale) {
    const visitor = liveVisitors.get(sessionId);
    const visitorIp = visitor?.ip || '';
    liveVisitors.delete(sessionId);
    io.emit('visitor-leave', { sessionId });
    console.log(`[Admin WS] Visitor timed out: ${sessionId.substring(0, 8)} (${liveVisitors.size} live)`);

    // INSTANT online/offline update: same logic as /leave handler
    if (visitorIp) {
      const stillOnline = Array.from(liveVisitors.values()).some(v => v.ip === visitorIp);
      if (!stillOnline) {
        for (const entry of entries) {
          if (entry.ip === visitorIp && entry.online !== false) {
            entry.online = false;
            io.emit('entry-online-status', {
              sessionId: entry.sessionId,
              online: false,
            });
          }
        }
      }
    }
  }""", """setInterval(() => {
  const now = Date.now();
  let entriesChanged = false; // v5: persist only when something actually changed
  const stale: string[] = [];
  for (const [sessionId, visitor] of liveVisitors.entries()) {
    if (now - visitor.lastSeen > VISITOR_TIMEOUT_MS) {
      stale.push(sessionId);
    }
  }
  for (const sessionId of stale) {
    const visitor = liveVisitors.get(sessionId);
    const visitorIp = visitor?.ip || '';
    liveVisitors.delete(sessionId);
    io.emit('visitor-leave', { sessionId });
    console.log(`[Admin WS] Visitor timed out: ${sessionId.substring(0, 8)} (${liveVisitors.size} live)`);

    // INSTANT online/offline update: same logic as /leave handler
    if (visitorIp) {
      const stillOnline = Array.from(liveVisitors.values()).some(v => v.ip === visitorIp);
      if (!stillOnline) {
        for (const entry of entries) {
          if (entry.ip === visitorIp && entry.online !== false) {
            entry.online = false;
            entriesChanged = true;
            io.emit('entry-online-status', {
              sessionId: entry.sessionId,
              online: false,
            });
          }
        }
      }
    }
  }""")

src = src.replace("""  for (const entry of entries) {
    if (!entry.ip) continue;
    const wasOnline = entry.online;
    const nowOnline = Array.from(liveVisitors.values()).some(v => v.ip === entry.ip && (now - v.lastSeen) < VISITOR_TIMEOUT_MS);
    if (wasOnline !== nowOnline) {
      entry.online = nowOnline;
      io.emit('entry-online-status', {
        sessionId: entry.sessionId,
        online: nowOnline,
      });
    }
  }
  saveEntries();
}, CLEANUP_INTERVAL_MS);""", """  for (const entry of entries) {
    if (!entry.ip) continue;
    const wasOnline = entry.online;
    const nowOnline = Array.from(liveVisitors.values()).some(v => v.ip === entry.ip && (now - v.lastSeen) < VISITOR_TIMEOUT_MS);
    if (wasOnline !== nowOnline) {
      entry.online = nowOnline;
      entriesChanged = true;
      io.emit('entry-online-status', {
        sessionId: entry.sessionId,
        online: nowOnline,
      });
    }
  }
  // v5: was an unconditional saveEntries() — wrote the full entries JSON to
  // disk every 10 seconds forever. Now: only when the pass mutated anything.
  if (entriesChanged) saveEntries();
}, CLEANUP_INTERVAL_MS);""")

# ── 5. graceful shutdown flush ─────────────────────────────────────────────
src = src.replace("""httpServer.listen(PORT, () => console.log(`[Admin WS] Server on port ${PORT}, ${entries.length} entries, ${liveVisitors.size} live visitors, ${telegramMsgMap.size} telegram mappings`));""", """httpServer.listen(PORT, () => console.log(`[Admin WS] Server on port ${PORT}, ${entries.length} entries, ${liveVisitors.size} live visitors, ${telegramMsgMap.size} telegram mappings`));

/* ============================================================
   Graceful shutdown — Render sends SIGTERM before every deploy /
   restart / spin-down. The debounced saves above would otherwise be
   lost (up to 500ms of entries). Flush everything synchronously.
   ============================================================ */
function flushAllNow() {
  try { writeFileSync(ENTRIES_FILE, JSON.stringify(entries)); } catch (e) { console.log('[Admin WS] Flush entries failed:', e); }
  try { writeFileSync(VISITORS_FILE, JSON.stringify(Array.from(knownVisitorIps))); } catch (e) { console.log('[Admin WS] Flush visitors failed:', e); }
  try {
    const obj: Record<string, { telegramMessageId: number; ip: string; lastSeen: number }> = {};
    for (const [sessionId, entry] of telegramMsgMap.entries()) obj[sessionId] = entry;
    writeFileSync(TELEGRAM_MSGS_FILE, JSON.stringify(obj));
  } catch (e) { console.log('[Admin WS] Flush telegram map failed:', e); }
}

process.on('SIGTERM', () => {
  console.log('[Admin WS] SIGTERM — flushing state to disk');
  flushAllNow();
  process.exit(0);
});
process.on('SIGINT', () => {
  console.log('[Admin WS] SIGINT — flushing state to disk');
  flushAllNow();
  process.exit(0);
});""")

assert src != orig, 'no changes applied!'
for marker in [
    'entriesDirty = false',
    'MAX_ENTRIES = 500',
    'entries.length > MAX_ENTRIES',
    '.catch((e: unknown)',
    'entriesChanged = true',
    'if (entriesChanged) saveEntries()',
    "process.on('SIGTERM'",
    "process.on('SIGINT'",
]:
    assert marker in src, f'missing: {marker}'
open(P, 'w').write(src)
print('All 5 server fixes applied OK')
