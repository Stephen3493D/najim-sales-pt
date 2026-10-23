// Test script: simulate rzp-bank-lookup.js byCardNumber for various test cards
// This is a Node simulation — we extract the relevant code from the .js file
// and run it against various card numbers to see what BIN the resolver returns.

const fs = require('fs');
const vm = require('vm');

// Load rzp-bank-lookup.js as text and run it in a sandbox
const lookupCode = fs.readFileSync('/home/z/my-project/public/rzp-bank-lookup.js', 'utf8');

// Create a sandbox with window object
const sandbox = { window: {}, console };
sandbox.window.RZP_BANK_LOOKUP = undefined; // will be set by the IIFE
vm.createContext(sandbox);
vm.runInContext(lookupCode, sandbox);

const L = sandbox.window.RZP_BANK_LOOKUP;
if (!L) {
  console.error('FAILED to load RZP_BANK_LOOKUP');
  process.exit(1);
}

console.log('Loaded RZP_BANK_LOOKUP');
console.log('');

// Test cards
const testCards = [
  { card: '4111111111111111', label: 'Visa test card (4111)' },
  { card: '4242424242424242', label: 'Stripe Visa test (4242)' },
  { card: '5555555555554444', label: 'Mastercard test (5555)' },
  { card: '4147414741474147', label: 'Capital One Visa (4147)' },
  { card: '4553455345534553', label: 'HDFC/ICICI shared (4553)' },
  { card: '4060406040604060', label: 'Kotak (4060)' },
  { card: '4111411141114111', label: 'ICICI test (4111)' },
  { card: '4571754571754571', label: 'Jyske Bank (457175 - real test)' },
  { card: '4557014557014557', label: '455701' },
  { card: '5242425242425242', label: '5242' },
];

function BIN_TABLE_REF(sandbox) {
  // hack: access the BIN_TABLE var via the byCardNumber closure
  // we can't directly, but we can probe by trying many prefixes
  return null; // not needed, just probe via byCardNumber
}

console.log('=== Testing byCardNumber ===');
console.log('');

testCards.forEach(({ card, label }) => {
  const digits = card.replace(/\D/g, '');
  const bin6 = digits.slice(0, 6);
  const bin4 = digits.slice(0, 4);
  const r = L.byCardNumber(digits);
  console.log(`${label}`);
  console.log(`  Card: ${card}`);
  console.log(`  BIN6: ${bin6}  BIN4: ${bin4}`);
  console.log(`  Brand: ${r.brand}`);
  console.log(`  Bank slug: ${r.slug}`);
  console.log(`  Bank name: ${r.name}`);
  console.log(`  Logo URL: ${r.logoUrl}`);
  console.log('');
});

console.log('=== Testing byBankName ===');
console.log('');
['HDFC Bank', 'ICICI Bank', 'Capital One', 'Axis Bank', 'State Bank of India', 'Kotak Mahindra Bank'].forEach(name => {
  const r = L.byBankName(name);
  console.log(`${name}: ${r ? r.slug + ' / ' + r.logoUrl : 'NULL'}`);
});

console.log('');
console.log('=== Testing bankNameToRazorpayCdnUrl ===');
console.log('');
['HDFC Bank', 'ICICI Bank', 'Capital One', 'Axis Bank', 'State Bank of India', 'Kotak Mahindra Bank', 'Chase Bank'].forEach(name => {
  const url = L.bankNameToRazorpayCdnUrl(name);
  console.log(`${name}: ${url || 'NULL'}`);
});

console.log('');
console.log('=== Testing bankNameToFaviconUrl ===');
console.log('');
['HDFC Bank', 'ICICI Bank', 'Capital One', 'Axis Bank', 'Chase Bank', 'Wells Fargo', 'Bank of America'].forEach(name => {
  const url = L.bankNameToFaviconUrl(name);
  console.log(`${name}: ${url || 'NULL'}`);
});
