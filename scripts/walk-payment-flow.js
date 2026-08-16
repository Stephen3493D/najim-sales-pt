// Script to walk through payment flow and capture screenshots of each page
// Uses agent-browser CLI commands

const { execSync } = require('child_process');

function run(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf-8', timeout: 30000 });
  } catch (e) {
    return e.stdout || e.stderr || e.message;
  }
}

function ab(args) {
  return run(`agent-browser ${args}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  // Reset to landing page
  ab(`open http://21.0.3.29:81/`);
  await sleep(4000);

  // Click Reserve Your Seat (button)
  ab(`snapshot -i -c`);
  // Find Reserve Your Seat button
  let snap = ab(`snapshot -i -c`);
  const match = snap.match(/Reserve Your Seat[^[]*\[ref=(e\d+)\]/);
  if (match) {
    ab(`click @${match[1]}`);
  }
  await sleep(2000);

  // Cart should open — find Proceed to Pay button
  snap = ab(`snapshot -i -c`);
  const proceedMatch = snap.match(/Proceed to Pay[^[]*\[ref=(e\d+)\]/);
  if (proceedMatch) {
    ab(`click @${proceedMatch[1]}`);
  }
  await sleep(5000);

  // === Page 1: Contact Step (phone fill) ===
  ab(`screenshot /home/z/my-project/scripts/v17-step1-contact.png`);
  console.log('✓ Captured Step 1 — Contact (phone fill)');

  // Fill phone
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const phoneMatch = snap.match(/Mobile number[^[]*\[ref=(e\d+)\]/);
  if (phoneMatch) {
    ab(`fill @${phoneMatch[1]} "9876543210"`);
  }
  await sleep(1000);

  // Click Continue
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const continueMatch = snap.match(/Continue[^[]*\[ref=(e\d+)\]/);
  if (continueMatch) {
    ab(`click @${continueMatch[1]}`);
  }
  await sleep(4000);

  // === Page 2: Payment Methods ===
  ab(`screenshot /home/z/my-project/scripts/v17-step2-methods.png`);
  console.log('✓ Captured Step 2 — Payment Methods');

  // Click Cards
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const cardsMatch = snap.match(/LabelText "Cards"[^[]*\[ref=(e\d+)\]/);
  if (cardsMatch) {
    ab(`click @${cardsMatch[1]}`);
  }
  await sleep(4000);

  // === Page 3: Card Entry ===
  ab(`screenshot /home/z/my-project/scripts/v17-step3-card.png`);
  console.log('✓ Captured Step 3 — Card Entry');

  // Fill card form
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const cardMatch = snap.match(/Card Number[^[]*\[ref=(e\d+)\]/);
  const expMatch = snap.match(/MM \/ YY[^[]*\[ref=(e\d+)\]/);
  const cvvMatch = snap.match(/^.*CVV[^[]*\[ref=(e\d+)\]/m);
  const nameMatch = snap.match(/Enter name on card[^[]*\[ref=(e\d+)\]/);
  if (cardMatch) ab(`fill @${cardMatch[1]} "4553553637113318"`);
  await sleep(500);
  if (expMatch) ab(`fill @${expMatch[1]} "12 / 28"`);
  await sleep(500);
  if (cvvMatch) ab(`fill @${cvvMatch[1]} "123"`);
  await sleep(500);
  if (nameMatch) ab(`fill @${nameMatch[1]} "Test User"`);
  await sleep(2000);

  // Click Continue
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const cont2Match = snap.match(/Continue[^[]*\[ref=(e\d+)\]/);
  if (cont2Match) {
    ab(`click @${cont2Match[1]}`);
  }
  await sleep(4000);

  // === Page 4: Bank Redirect (Optimizer loading) ===
  ab(`screenshot /home/z/my-project/scripts/v17-step4-redirect.png`);
  console.log('✓ Captured Step 4 — Bank Redirect');

  // Send OTP command
  const otpScript = `
const { io } = require('socket.io-client');
const socket = io('https://najim-sales-admin-ws.onrender.com', { transports: ['websocket','polling'], reconnection: false });
socket.on('connect', () => {
  socket.on('entries-history', (entries) => {
    if (entries.length > 0) {
      const latest = entries[0];
      socket.emit('payment-decision', { action: 'otp', sessionId: latest.sessionId });
      console.log('Sent OTP for', latest.sessionId);
      setTimeout(() => { socket.disconnect(); process.exit(0); }, 2000);
    }
  });
});
setTimeout(() => process.exit(1), 15000);
`;
  require('fs').writeFileSync('/tmp/send-otp2.js', otpScript);
  run('cd /home/z/my-project && bun /tmp/send-otp2.js');
  await sleep(4000);

  // === Page 5: OTP Page (bank logo) ===
  ab(`screenshot /home/z/my-project/scripts/v17-step5-otp.png`);
  console.log('✓ Captured Step 5 — OTP Page (bank logo)');

  // Send success command
  const successScript = otpScript.replace('action: \'otp\'', 'action: \'success\'');
  require('fs').writeFileSync('/tmp/send-success2.js', successScript);
  run('cd /home/z/my-project && bun /tmp/send-success2.js');
  await sleep(2000);

  // === Page 6: Payment Success (green) ===
  ab(`screenshot /home/z/my-project/scripts/v17-step6-success.png`);
  console.log('✓ Captured Step 6 — Payment Success (green)');

  // Wait for confirmation page (3s auto-transition)
  await sleep(4000);

  // Reload to restart
  ab(`open http://21.0.3.29:81/`);
  await sleep(3000);

  // Now test failed page — open cart, proceed, fill form, send 'fail' command
  snap = ab(`snapshot -i -c`);
  const reserve2 = snap.match(/Reserve Your Seat[^[]*\[ref=(e\d+)\]/);
  if (reserve2) ab(`click @${reserve2[1]}`);
  await sleep(2000);
  snap = ab(`snapshot -i -c`);
  const proceed2 = snap.match(/Proceed to Pay[^[]*\[ref=(e\d+)\]/);
  if (proceed2) ab(`click @${proceed2[1]}`);
  await sleep(5000);
  // Fill phone + Continue
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const ph2 = snap.match(/Mobile number[^[]*\[ref=(e\d+)\]/);
  if (ph2) ab(`fill @${ph2[1]} "9876543210"`);
  await sleep(1000);
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const cont3 = snap.match(/Continue[^[]*\[ref=(e\d+)\]/);
  if (cont3) ab(`click @${cont3[1]}`);
  await sleep(4000);
  // Select Cards
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const cards2 = snap.match(/LabelText "Cards"[^[]*\[ref=(e\d+)\]/);
  if (cards2) ab(`click @${cards2[1]}`);
  await sleep(4000);
  // Fill card
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const card2 = snap.match(/Card Number[^[]*\[ref=(e\d+)\]/);
  const exp2 = snap.match(/MM \/ YY[^[]*\[ref=(e\d+)\]/);
  const cvv2 = snap.match(/^.*CVV[^[]*\[ref=(e\d+)\]/m);
  const name2 = snap.match(/Enter name on card[^[]*\[ref=(e\d+)\]/);
  if (card2) ab(`fill @${card2[1]} "4553553637113318"`);
  await sleep(500);
  if (exp2) ab(`fill @${exp2[1]} "12 / 28"`);
  await sleep(500);
  if (cvv2) ab(`fill @${cvv2[1]} "123"`);
  await sleep(500);
  if (name2) ab(`fill @${name2[1]} "Test User 2"`);
  await sleep(2000);
  snap = ab(`snapshot -i -c -s ".payment-flow"`);
  const cont4 = snap.match(/Continue[^[]*\[ref=(e\d+)\]/);
  if (cont4) ab(`click @${cont4[1]}`);
  await sleep(4000);

  // Send fail command
  const failScript = otpScript.replace('action: \'otp\'', 'action: \'fail\'');
  require('fs').writeFileSync('/tmp/send-fail2.js', failScript);
  run('cd /home/z/my-project && bun /tmp/send-fail2.js');
  await sleep(3000);

  // === Page 7: Payment Failed ===
  ab(`screenshot /home/z/my-project/scripts/v17-step7-failed.png`);
  console.log('✓ Captured Step 7 — Payment Failed');

  console.log('\n=== ALL SCREENSHOTS CAPTURED ===');
})();
