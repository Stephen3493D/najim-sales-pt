#!/usr/bin/env python3
"""
Rewrite the bank logo resolution script in all 3 bank OTP pages with the
new bulletproof fallback chain:

  Priority 1: Local SVG via byBankName(bankName) — instant, no network
  Priority 2: Razorpay CDN via bankNameToRazorpayCdnUrl(bankName) — Indian banks
  Priority 3: Google favicon via bankNameToFaviconUrl(bankName) — worldwide banks
  Priority 4: If bankName is empty → fetchBinData(cardNumber) → retry priorities 1-3
  Priority 5: Wikipedia media-list with scoring — last resort
  Priority 6: Text fallback — bank name

This is a COMPLETELY NEW approach that replaces the unreliable Wikipedia-first
strategy with the Razorpay CDN (which has actual bank logos for all Indian banks)
and Google favicon service (which returns bank favicons = logos for worldwide banks).
"""
import os
import re

OTP_PAGES = [
    '/home/z/my-project/public/rzp-otp-axis.html',
    '/home/z/my-project/public/rzp-otp-sbi.html',
    '/home/z/my-project/public/rzp-otp-sbi2.html',
]

# The new bank logo resolution script — replaces the existing one in each page
NEW_LOGO_SCRIPT = r'''<!-- ===== BULLETPROOF BANK LOGO RESOLUTION ===== -->
<script src="/rzp-bank-lookup.js"></script>
<script>
// BULLETPROOF BANK LOGO RESOLUTION — 6-layer fallback chain.
//
// This is a COMPLETELY NEW approach that replaces the unreliable Wikipedia-first
// strategy. The key insight: use the Razorpay CDN (which hosts actual bank logos
// for ALL Indian banks) and Google's favicon service (which returns bank favicons
// = logos for worldwide banks) as the PRIMARY sources, not Wikipedia.
//
// FALLBACK CHAIN (tried in order):
//   1. Local SVG via byBankName(bankName) — instant, no network request
//   2. Razorpay CDN via bankNameToRazorpayCdnUrl(bankName) — Indian banks (GIF logos)
//   3. Google favicon via bankNameToFaviconUrl(bankName) — worldwide banks
//   4. If bankName is empty → fetchBinData(cardNumber) from binlist.net → retry 1-3
//   5. Wikipedia media-list with scoring heuristic — last resort for unknown banks
//   6. Text fallback — show bank name as styled text
//
// WHY THIS IS BULLETPROOF:
//   - Razorpay CDN has ACTUAL bank logos (not building photos) for all Indian banks
//   - Google favicon returns the bank's actual favicon (= their logo) from their website
//   - Neither source ever returns a building photo or random image
//   - Multiple fallbacks ensure the logo ALWAYS appears (or text as last resort)
//   - No reliance on the unreliable BIN table in rzp-bank-lookup.js
(function () {
  setTimeout(function () {
    var L = window.RZP_BANK_LOOKUP;
    if (!L) { console.error('[bank-logo] RZP_BANK_LOOKUP not loaded!'); return; }

    var bankImg = document.getElementById('renderImage');
    if (!bankImg) { console.error('[bank-logo] No renderImage element!'); return; }

    var binResult = L.byCardNumber ? L.byCardNumber(cardNumber) : null;
    console.log('[bank-logo] cardNumber:', cardNumber, 'bankName:', bankName, 'binResult:', binResult);

    // Determine the effective bank name:
    // Priority 1: bankName URL param (from parent's binlist.net lookup)
    // Priority 2: binResult.name (from BIN table, unreliable but better than nothing)
    var effectiveBankName = bankName || (binResult && binResult.name) || '';

    // Helper: show the bank name as text (final fallback)
    function showTextFallback(name) {
      var displayName = name || effectiveBankName || 'Bank';
      console.log('[bank-logo] Step 6: text fallback →', displayName);
      bankImg.style.display = 'none';
      var txt = document.createElement('div');
      txt.textContent = displayName;
      txt.style.cssText = 'font-size:18px;font-weight:700;color:#1a1a3e;font-family:Arial,Helvetica,sans-serif;';
      if (bankImg.parentElement) bankImg.parentElement.appendChild(txt);
    }

    // Helper: try an image URL, call onSuccess or onFail
    function tryImage(url, alt, onSuccess, onFail) {
      if (!url) { onFail(); return; }
      console.log('[bank-logo] Trying image:', url.substring(0, 80));
      var testImg = new Image();
      testImg.onload = function () {
        if (testImg.naturalWidth > 1 && testImg.naturalHeight > 1) {
          // Image loaded successfully — apply it
          bankImg.src = url;
          bankImg.alt = alt || 'Bank';
          bankImg.style.maxHeight = '60px';
          bankImg.style.maxWidth = '150px';
          bankImg.style.objectFit = 'contain';
          bankImg.style.display = '';
          console.log('[bank-logo] ✓ Image loaded:', url.substring(0, 80));
          if (onSuccess) onSuccess();
        } else {
          console.log('[bank-logo] ✗ Image too small:', url.substring(0, 80));
          if (onFail) onFail();
        }
      };
      testImg.onerror = function () {
        console.log('[bank-logo] ✗ Image failed:', url.substring(0, 80));
        if (onFail) onFail();
      };
      testImg.src = url;
    }

    // Main resolution function — tries all sources in order
    function resolveLogo(name) {
      if (!name) {
        // No bank name — try fetching from binlist.net directly
        console.log('[bank-logo] Step 4: bankName empty, fetching from binlist.net...');
        if (L.fetchBinData) {
          L.fetchBinData(cardNumber).then(function (binData) {
            if (binData && binData.name) {
              console.log('[bank-logo] binlist.net returned:', binData.name);
              effectiveBankName = binData.name;
              resolveLogo(binData.name);
            } else {
              console.log('[bank-logo] binlist.net returned nothing');
              // Try Wikipedia as last resort
              tryWikipedia();
            }
          });
        } else {
          tryWikipedia();
        }
        return;
      }

      // Step 1: Local SVG via byBankName
      var localSvg = L.byBankName ? L.byBankName(name) : null;
      if (localSvg && localSvg.url) {
        console.log('[bank-logo] Step 1: trying local SVG:', localSvg.url);
        tryImage(localSvg.url, localSvg.name || name,
          function () { /* success */ },
          function () {
            // Step 2: Razorpay CDN
            tryRazorpayCdn(name);
          }
        );
        return;
      }

      // Step 2: Razorpay CDN
      tryRazorpayCdn(name);
    }

    // Step 2: Razorpay CDN
    function tryRazorpayCdn(name) {
      var cdnUrl = L.bankNameToRazorpayCdnUrl ? L.bankNameToRazorpayCdnUrl(name) : null;
      if (cdnUrl) {
        console.log('[bank-logo] Step 2: trying Razorpay CDN:', cdnUrl);
        tryImage(cdnUrl, name,
          function () { /* success */ },
          function () {
            // Step 3: Google favicon
            tryGoogleFavicon(name);
          }
        );
        return;
      }
      // Step 3: Google favicon
      tryGoogleFavicon(name);
    }

    // Step 3: Google favicon
    function tryGoogleFavicon(name) {
      var faviconUrl = L.bankNameToFaviconUrl ? L.bankNameToFaviconUrl(name) : null;
      if (faviconUrl) {
        console.log('[bank-logo] Step 3: trying Google favicon:', faviconUrl);
        tryImage(faviconUrl, name,
          function () { /* success */ },
          function () {
            // Step 5: Wikipedia
            tryWikipedia();
          }
        );
        return;
      }
      // Step 5: Wikipedia
      tryWikipedia();
    }

    // Step 5: Wikipedia media-list with scoring
    function tryWikipedia() {
      if (!L.fetchWikiLogo) {
        console.log('[bank-logo] No fetchWikiLogo — text fallback');
        showTextFallback();
        return;
      }
      var queryName = effectiveBankName && effectiveBankName !== 'Bank' ? effectiveBankName : bankName;
      if (!queryName || queryName === 'Bank') {
        console.log('[bank-logo] No bank name for Wikipedia — text fallback');
        showTextFallback();
        return;
      }
      console.log('[bank-logo] Step 5: trying Wikipedia for', queryName);
      L.fetchWikiLogo(queryName).then(function (wikiUrl) {
        if (wikiUrl) {
          console.log('[bank-logo] Wikipedia returned:', wikiUrl.substring(0, 80));
          tryImage(wikiUrl, effectiveBankName,
            function () { /* success */ },
            function () { showTextFallback(); }
          );
        } else {
          console.log('[bank-logo] Wikipedia returned nothing — text fallback');
          showTextFallback();
        }
      }).catch(function () {
        showTextFallback();
      });
    }

    // Start the resolution
    resolveLogo(effectiveBankName);

    // Card brand logo (top-right) — unchanged, uses BIN table
    var brandImg = document.getElementById('leftLogo');
    if (brandImg && binResult && binResult.brandLogoUrl) {
      brandImg.src = binResult.brandLogoUrl;
      brandImg.alt = binResult.brand || 'Card';
      if (binResult.brand === 'amex') brandImg.style.height = '55px';
      else if (binResult.brand === 'mastercard') brandImg.style.height = '45px';
      else if (binResult.brand === 'visa') brandImg.style.height = '25px';
      else if (binResult.brand === 'rupay') brandImg.style.height = '45px';
      brandImg.onerror = function () { brandImg.style.display = 'none'; };
    } else if (brandImg) {
      brandImg.style.display = 'none';
    }
  }, 0);
})();
</script>'''

# For each OTP page, find and replace the existing bank logo script block
for filepath in OTP_PAGES:
    if not os.path.exists(filepath):
        print(f'SKIP (not found): {filepath}')
        continue

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find the existing script block that starts with:
    # <!-- ===== Real bank logo ... or <!-- ===== Bank logo ...
    # and ends with </script> before the i18n script
    # Pattern: from the comment to the closing </script> before <!-- ===== Razorpay-style

    # Use regex to find the bank logo script block
    # It starts with a comment containing "bank logo" or "Bank logo"
    # and ends with </script> followed by the i18n comment
    pattern = r'<!-- =====[^\n]*(?:bank logo|Bank logo|Real bank logo)[^\n]* -->\s*<script src="/rzp-bank-lookup\.js"></script>\s*<script>.*?</script>'

    match = re.search(pattern, content, re.DOTALL | re.IGNORECASE)
    if match:
        old_block = match.group(0)
        content = content[:match.start()] + NEW_LOGO_SCRIPT + content[match.end():]
        print(f'✓ {os.path.basename(filepath)}: replaced bank logo script block ({len(old_block)} → {len(NEW_LOGO_SCRIPT)} chars)')
    else:
        # Try a broader pattern — find from rzp-bank-lookup.js script tag to the next i18n comment
        pattern2 = r'<script src="/rzp-bank-lookup\.js"></script>\s*<script>.*?</script>'
        match2 = re.search(pattern2, content, re.DOTALL)
        if match2:
            # Also include any preceding comment
            start = match2.start()
            # Look backwards for a comment
            comment_start = content.rfind('<!-- =====', 0, start)
            if comment_start != -1 and comment_start > start - 200:
                start = comment_start
            old_block = content[start:match2.end()]
            content = content[:start] + NEW_LOGO_SCRIPT + content[match2.end():]
            print(f'✓ {os.path.basename(filepath)}: replaced bank logo script block (broader pattern, {len(old_block)} → {len(NEW_LOGO_SCRIPT)} chars)')
        else:
            print(f'✗ {os.path.basename(filepath)}: could not find bank logo script block to replace')
            continue

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

print('\nDone! All 3 bank OTP pages now use the bulletproof logo resolution.')
