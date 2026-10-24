// verify-otp-logos.js
// Serves /public via http-server and screenshots each rzp-otp*.html page
// to verify the actual bank SVG logo renders (instead of bank-name text).

const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const PUB = path.resolve(__dirname, '..', 'public');
const OUT = path.resolve(__dirname, 'otp-verify');
fs.mkdirSync(OUT, { recursive: true });

// Minimal static file server (no extra deps)
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/' || p === '') p = '/index.html';
  const fp = path.join(PUB, p);
  if (!fp.startsWith(PUB) || !fs.existsSync(fp) || !fs.statSync(fp).isFile()) {
    res.writeHead(404); res.end('not found'); return;
  }
  const ext = path.extname(fp).toLowerCase();
  const types = { '.html':'text/html', '.js':'application/javascript', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.css':'text/css' };
  res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

const PORT = 4399;
const URL = `http://localhost:${PORT}`;

const PAGES = [
  { name: 'rzp-otp-hdfc',       url: '/rzp-otp.html?cardNumber=4553660000000001&bankName=HDFC%20Bank&sessionId=test&expiry=12%2F25&cvv=123&name=Test' },
  { name: 'rzp-otp-icici',      url: '/rzp-otp.html?cardNumber=4111000000000001&bankName=ICICI%20Bank&sessionId=test&expiry=12%2F25&cvv=123&name=Test' },
  { name: 'rzp-otp-axis',       url: '/rzp-otp.html?cardNumber=4591000000000001&bankName=Axis%20Bank&sessionId=test&expiry=12%2F25&cvv=123&name=Test' },
  { name: 'rzp-otp-sbi',        url: '/rzp-otp.html?cardNumber=4178000000000001&bankName=State%20Bank%20of%20India&sessionId=test&expiry=12%2F25&cvv=123&name=Test' },
  { name: 'rzp-otp-kotak',      url: '/rzp-otp.html?cardNumber=4113000000000001&bankName=Kotak%20Mahindra%20Bank&sessionId=test&expiry=12%2F25&cvv=123&name=Test' },
  { name: 'rzp-otp-idbi',       url: '/rzp-otp.html?cardNumber=4571000000000001&bankName=IDBI%20Bank&sessionId=test&expiry=12%2F25&cvv=123&name=Test' },
  // Per-bank static HTML pages
  { name: 'rzp-otp-axis-html',  url: '/rzp-otp-axis.html?sessionId=test&cardNumber=4591000000000001&amount=100&bankName=Axis%20Bank&cardBrand=visa&phoneLast=1234' },
  { name: 'rzp-otp-icici-html',  url: '/rzp-otp-icici.html?sessionId=test&cardNumber=4111000000000001&amount=100&bankName=ICICI%20Bank&cardBrand=visa&phoneLast=1234' },
  { name: 'rzp-otp-sbi-html',    url: '/rzp-otp-sbi.html?sessionId=test&cardNumber=4178000000000001&amount=100&bankName=State%20Bank%20of%20India&cardBrand=visa&phoneLast=1234' },
  { name: 'rzp-otp-kotak-html',  url: '/rzp-otp-kotak.html?sessionId=test&cardNumber=4113000000000001&amount=100&bankName=Kotak%20Mahindra%20Bank&cardBrand=visa&phoneLast=1234' },
];

(async () => {
  await new Promise((r) => server.listen(PORT, r));
  console.log(`Static server on ${URL}`);

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 414, height: 896 } });
  const results = [];

  for (const p of PAGES) {
    const page = await ctx.newPage();
    const logs = [];
    page.on('console', (m) => logs.push(`[console] ${m.text()}`));
    page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
    page.on('requestfailed', (r) => logs.push(`[reqfail] ${r.url()}`));

    try {
      await page.goto(URL + p.url, { waitUntil: 'domcontentloaded', timeout: 10000 });
      // Wait for the IIFE setTimeout(0) + binlist.net (which will fail in test env) + fallback
      await page.waitForTimeout(2500);

      // Inspect: count <img> with src containing /bank-logos/
      const logoImgs = await page.$$eval('img', (imgs) =>
        imgs.filter((i) => i.src && i.src.includes('/bank-logos/'))
            .map((i) => ({ src: i.src, naturalW: i.naturalWidth, naturalH: i.naturalHeight, complete: i.complete }))
      );
      const txtBankName = await page.$$eval('div', (divs) => {
        // Look for any div whose textContent === bankName variants
        const matches = [];
        for (const d of divs) {
          const t = (d.textContent || '').trim();
          if (['HDFC Bank', 'ICICI Bank', 'Axis Bank', 'State Bank of India', 'Kotak Mahindra Bank', 'IDBI Bank'].includes(t)) {
            matches.push({ text: t, parentClass: d.parentElement?.className || '' });
          }
        }
        return matches.slice(0, 3);
      });

      const shotPath = path.join(OUT, `${p.name}.png`);
      await page.screenshot({ path: shotPath, fullPage: false });

      const ok = logoImgs.length > 0 && logoImgs.some((i) => i.naturalW > 1 && i.naturalH > 1);
      results.push({ name: p.name, ok, logoImgs, txtBankName, logs: logs.slice(0, 5) });
      console.log(`  ${ok ? '✓ LOGO' : '✗ TEXT?'} ${p.name}: imgs=${JSON.stringify(logoImgs.map(i=>({src:i.src.replace(URL,''),w:i.naturalW,h:i.naturalH})))}`);
      if (txtBankName.length > 0) console.log(`      ⚠ bank-name-as-TEXT divs still present: ${JSON.stringify(txtBankName)}`);
    } catch (e) {
      results.push({ name: p.name, ok: false, error: e.message, logs: logs.slice(0, 5) });
      console.log(`  ✗ ERROR ${p.name}: ${e.message}`);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  server.close();

  const okCount = results.filter((r) => r.ok).length;
  console.log(`\nRESULT: ${okCount}/${results.length} pages show bank SVG logo`);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  console.log(`Screenshots + results saved to ${OUT}`);
  process.exit(okCount === results.length ? 0 : 1);
})();
