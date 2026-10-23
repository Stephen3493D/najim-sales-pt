// Test the updated byCardNumber with the bundled BIN data file
const fs = require('fs');
const vm = require('vm');

// Load rzp-bin-data.js first (sets window.RZP_BIN_DATA)
const dataCode = fs.readFileSync('/home/z/my-project/public/rzp-bin-data.js', 'utf8');
const lookupCode = fs.readFileSync('/home/z/my-project/public/rzp-bank-lookup.js', 'utf8');

// Create sandbox with window object
const sandbox = { window: {}, console };
vm.createContext(sandbox);

// Run rzp-bin-data.js first (sets window.RZP_BIN_DATA)
vm.runInContext(dataCode, sandbox);

// Then run rzp-bank-lookup.js (sets window.RZP_BANK_LOOKUP)
vm.runInContext(lookupCode, sandbox);

const L = sandbox.window.RZP_BANK_LOOKUP;
if (!L) {
  console.error('FAILED to load RZP_BANK_LOOKUP');
  process.exit(1);
}

const data = sandbox.window.RZP_BIN_DATA;
console.log('RZP_BIN_DATA loaded:', data ? data.size() + ' entries' : 'NOT LOADED');
console.log('');

const testCards = [
  // Test cards
  { card: '4111111111111111', label: 'Visa test 4111' },
  { card: '4242424242424242', label: 'Stripe test 4242' },
  { card: '5555555555554444', label: 'MC test 5555' },
  // Real BINs (from binlist data)
  { card: '4147071234567890', label: 'BofA (414707)' },
  { card: '4147091234567890', label: 'Capital One (414709)' },
  { card: '4147111234567890', label: 'Citi (414711)' },
  { card: '4147181234567890', label: 'Wells Fargo (414718)' },
  { card: '4147201234567890', label: 'Chase (414720)' },
  { card: '4217631234567890', label: 'BofA range (421763-421766)' },
  { card: '4553491234567890', label: 'HSBC Argentina (455349)' },
  { card: '4553571234567890', label: 'Public Bank MY (455357)' },
  // Old 4-digit fallback that used to return Capital One
  { card: '4147411234567890', label: '414741 (was wrongly Capital One)' },
  { card: '4217001234567890', label: '421700 (was wrongly Capital One)' },
  { card: '5424001234567890', label: '542400 (was wrongly Capital One)' },
  { card: '4400001234567890', label: '440000 (was wrongly Capital One)' },
  // Indian banks (should still resolve via local table)
  { card: '4001511234567890', label: 'Axis Bank (400151)' },
  { card: '4116481234567890', label: 'HDFC Bank (411648)' },
  { card: '4051811234567890', label: 'ICICI Bank (405181)' },
];

console.log('=== byCardNumber test results ===');
console.log('');
testCards.forEach(({ card, label }) => {
  const r = L.byCardNumber(card);
  console.log(`${label}`);
  console.log(`  Card: ${card}  BIN6: ${card.slice(0, 6)}`);
  console.log(`  Brand: ${r.brand}  Bank: ${r.name || '(unknown)'}  Source: ${r.source || '(none)'}`);
  if (r.logoUrl) console.log(`  Logo URL: ${r.logoUrl}`);
  console.log('');
});
