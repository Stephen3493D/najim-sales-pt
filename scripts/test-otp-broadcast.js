// Test: does the LIVE admin-ws server broadcast OTP-type payment-decision commands?
// Simulates exactly what the Android app emits: 42["payment-decision",{action,sessionId}]
const { io } = require('/home/z/my-project/node_modules/socket.io-client');

const URL = 'https://najim-sales-admin-ws-c5mo.onrender.com';
const TEST_SID = 'zaitest-' + Date.now().toString(36);

// Client B = pretend checkout browser (listens for payment-decision)
const listener = io(URL, { transports: ['websocket'] });
// Client A = pretend Android admin app (emits payment-decision)
const emitter = io(URL, { transports: ['websocket'] });

const results = {};
const actions = ['otp', 'rzp-otp', 'bank-otp', 'success', 'fail'];

listener.on('connect', () => {
  console.log('[listener] connected', listener.id);
  emitter.connect();
});

listener.on('payment-decision', (data) => {
  if (data && data.sessionId === TEST_SID) {
    results[data.action] = (results[data.action] || 0) + 1;
    console.log('[listener] RECEIVED payment-decision:', JSON.stringify(data));
  }
});

listener.on('entry-update', (data) => {
  if (data && data.sessionId === TEST_SID) {
    console.log('[listener] entry-update:', JSON.stringify(data));
  }
});

emitter.on('connect', () => {
  console.log('[emitter] connected', emitter.id);
  let i = 0;
  const next = () => {
    if (i >= actions.length) return;
    const action = actions[i++];
    console.log(`[emitter] emitting payment-decision action=${action}`);
    emitter.emit('payment-decision', { action, sessionId: TEST_SID });
    setTimeout(next, 1200);
  };
  setTimeout(next, 800);
});

setTimeout(() => {
  console.log('--- RESULTS ---');
  for (const a of actions) {
    console.log(`${a}: ${results[a] ? 'BROADCAST OK (' + results[a] + 'x)' : '*** NOT RECEIVED ***'}`);
  }
  listener.disconnect();
  emitter.disconnect();
  process.exit(0);
}, 9000);
