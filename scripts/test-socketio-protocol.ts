/**
 * Protocol validation test — connects to the LIVE admin-ws server using a
 * hand-implemented Engine.IO v4 / Socket.IO v5 client over a raw WebSocket,
 * exactly like the Android app's SocketIOClient will do.
 *
 * Validates:
 *  1. wss://.../socket.io/?EIO=4&transport=websocket handshake works
 *  2. `0{...}` open packet arrives, we send `40`
 *  3. `40{...}` connect ack arrives
 *  4. Server pings with `2`, we answer `3`
 *  5. `42["entries-history",[...]]` + `42["visitors-history",[...]]` arrive
 *  6. HTTP endpoints /health, /stock-status, /admin-settings respond
 */

const WS_URL = 'wss://najim-sales-admin-ws-c5mo.onrender.com/socket.io/?EIO=4&transport=websocket';
const HTTP_BASE = 'https://najim-sales-admin-ws-c5mo.onrender.com';

const log = (...a) => console.log(new Date().toISOString().slice(11, 23), ...a);

// --- HTTP endpoint checks ---
const health = await fetch(`${HTTP_BASE}/health`).then(r => r.json()).catch(e => ({ error: String(e) }));
log('GET /health →', JSON.stringify(health));
const stock = await fetch(`${HTTP_BASE}/stock-status`).then(r => r.json()).catch(e => ({ error: String(e) }));
log('GET /stock-status →', JSON.stringify(stock));
const settings = await fetch(`${HTTP_BASE}/admin-settings`).then(r => r.json()).catch(e => ({ error: String(e) }));
log('GET /admin-settings →', JSON.stringify(settings));

// --- WebSocket protocol test ---
const ws = new WebSocket(WS_URL);
let connected = false;
const seen = new Set();

ws.addEventListener('open', () => log('WS OPEN'));
ws.addEventListener('close', (e) => log('WS CLOSE', e.code, e.reason));
ws.addEventListener('error', (e) => log('WS ERROR', e.message || e.type));

ws.addEventListener('message', (ev) => {
  const msg = String(ev.data);
  if (msg.startsWith('0')) {
    log('OPEN PACKET:', msg.slice(0, 200));
    ws.send('40'); // CONNECT to namespace "/"
    return;
  }
  if (msg === '40' || msg.startsWith('40')) {
    connected = true;
    log('CONNECTED (ns ack):', msg.slice(0, 120));
    return;
  }
  if (msg === '2') { log('PING → sent PONG'); ws.send('3'); return; }
  if (msg === '3') { log('PONG received'); return; }
  if (msg.startsWith('42')) {
    // 42["event", payload]
    try {
      const arr = JSON.parse(msg.slice(2));
      const event = arr[0];
      const payload = arr[1];
      if (!seen.has(event)) {
        seen.add(event);
        const p = JSON.stringify(payload);
        log(`EVENT "${event}" (first) →`, p.slice(0, 300) + (p.length > 300 ? '…' : ''));
      } else {
        log(`EVENT "${event}" (repeat)`);
      }
      // Echo a harmless client→server event to prove emit works
      if (event === 'entries-history' && !seen.has('__echo')) {
        seen.add('__echo');
        ws.send('42["register-checkout","protocol_test_ignore"]');
        log('EMITTED register-checkout (harmless)');
      }
    } catch (e) {
      log('EVENT PARSE ERROR', msg.slice(0, 100));
    }
    return;
  }
  if (msg.startsWith('41')) { log('SERVER DISCONNECT packet:', msg); return; }
  if (msg.startsWith('44')) { log('CONNECT ERROR packet:', msg); return; }
  log('OTHER PACKET:', msg.slice(0, 120));
});

setTimeout(() => {
  log('--- SUMMARY ---');
  log('connected:', connected, '| unique events:', [...seen].filter(s => !s.startsWith('__')).join(', '));
  log('entries-history OK:', seen.has('entries-history'), '| visitors-history OK:', seen.has('visitors-history'));
  process.exit(0);
}, 20000);
