/**
 * rzp-bin-resolver.js — Autonomous BIN resolution + contact info generator.
 *
 * SINGLE SOURCE OF TRUTH for the entire payment flow:
 *   rzp-card.html → (types 6 digits) → resolveBin() → posts result to parent
 *   rzp-otp.html, rzp-otp-sbi.html, rzp-otp-sbi2.html, rzp-otp-axis.html
 *     → on mount, read cardNumber from URL → resolveBin() → display bank name + logo
 *
 * FEATURES:
 *   - Local BIN table lookup (instant, offline) via rzp-bank-lookup.js
 *   - binlist.net API fallback (network)
 *   - sessionStorage cache (survives page reloads, shared across iframes)
 *   - 5-layer bank logo fallback chain: local SVG → byBankName → Razorpay CDN
 *     → Google favicon → Wikipedia → blank
 *   - Deterministic contact info (email + phone) generator from card number
 *     (same card → same email/phone, every time, on every page)
 *
 * USAGE:
 *   // Async resolution (preferred):
 *   RZP_BIN_RESOLVER.resolveBin(cardNumber).then(info => {
 *     // info.bankName, info.slug, info.logoUrl, info.brand, info.brandLogoUrl
 *   });
 *
 *   // Synchronous cached lookup (returns null if not cached):
 *   var info = RZP_BIN_RESOLVER.getCached(cardNumber);
 *
 *   // Contact info (deterministic from card):
 *   var c = RZP_BIN_RESOLVER.generateContactInfo(cardNumber);
 *   // c.phoneLast4, c.maskedPhone, c.emailLocal, c.maskedEmail
 *
 *   // Apply bank logo to an <img> element with full fallback chain:
 *   RZP_BIN_RESOLVER.applyBankLogo(imgEl, cardNumber, bankName);
 */
(function () {
  if (window.RZP_BIN_RESOLVER) return; // already loaded

  var CACHE_KEY = 'rzp_bin_cache_v1';
  var CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

  // ============================================================
  // sessionStorage cache (survives iframe reloads, shared across pages)
  // ============================================================
  function readCache() {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return {};
      return JSON.parse(raw);
    } catch (e) { return {}; }
  }
  function writeCache(cache) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch (e) {}
  }
  function getCachedEntry(bin6) {
    if (!bin6 || bin6.length < 6) return null;
    var cache = readCache();
    var entry = cache[bin6];
    if (!entry) return null;
    // TTL check
    if (Date.now() - entry.ts > CACHE_TTL_MS) return null;
    return entry.info;
  }
  function setCachedEntry(bin6, info) {
    if (!bin6 || bin6.length < 6 || !info) return;
    var cache = readCache();
    cache[bin6] = { ts: Date.now(), info: info };
    writeCache(cache);
  }

  // ============================================================
  // Local BIN table lookup (instant, offline) — delegates to rzp-bank-lookup.js
  // ============================================================
  function localLookup(cardNumber) {
    var L = window.RZP_BANK_LOOKUP;
    if (!L || !L.byCardNumber) return null;
    try {
      var r = L.byCardNumber(cardNumber);
      if (!r) return null;
      // Only return if we have a bank name or slug (not just brand)
      if (!r.name && !r.slug) return null;
      return {
        bankName: r.name || '',
        slug: r.slug || '',
        logoUrl: r.logoUrl || '',
        brand: r.brand || '',
        brandLogoUrl: r.brandLogoUrl || '',
        source: 'local'
      };
    } catch (e) { return null; }
  }

  // ============================================================
  // BIN lookup via server-side proxy (avoids CORS)
  //
  // binlist.net (Cloudflare-fronted) returns 403 for any cross-origin browser
  // request because the browser automatically sends the `Origin` header. To
  // work around this, we route the request through our own /api/bin-lookup
  // Next.js API route which runs server-side (no Origin header → 200 OK).
  // This is the SAME approach used by admin-ws/index.ts for the admin panel,
  // so the OTP pages show the same bank names as the admin panel.
  // ============================================================
  function binlistLookup(bin6) {
    if (!bin6 || bin6.length < 6) return Promise.resolve(null);
    // Use the server-side proxy (same-origin → no CORS issues)
    return fetch('/api/bin-lookup?bin=' + encodeURIComponent(bin6))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.bankName) return null;
        // Try to get a local SVG slug + logoUrl from the bank name
        var L = window.RZP_BANK_LOOKUP;
        var slug = '';
        var logoUrl = '';
        if (L && L.byBankName) {
          var byName = L.byBankName(data.bankName);
          if (byName) {
            slug = byName.slug || '';
            logoUrl = byName.logoUrl || '';
          }
        }
        return {
          bankName: data.bankName,
          slug: slug,
          logoUrl: logoUrl,
          brand: data.brand || '',
          brandLogoUrl: '',
          source: 'proxy'
        };
      })
      .catch(function () { return null; });
  }

  // ============================================================
  // Main resolver: local → cache → binlist → cache result
  // ============================================================
  function resolveBin(cardNumber) {
    var digits = String(cardNumber || '').replace(/\D/g, '');
    if (digits.length < 6) {
      return Promise.resolve({
        bankName: '', slug: '', logoUrl: '', brand: '', brandLogoUrl: '', source: 'none'
      });
    }
    var bin6 = digits.slice(0, 6);

    // 1. Check sessionStorage cache first (instant)
    var cached = getCachedEntry(bin6);
    if (cached) {
      return Promise.resolve(cached);
    }

    // 2. Local BIN table lookup (instant)
    //    Includes: bundled open-source data (6,568 BINs) + Indian bank table (508 BINs).
    //    EXACT 6-digit match only — no 4-digit fallback (which produced wrong results
    //    like "Capital One" for every 4147xx card when only 414709 is Capital One).
    var local = localLookup(digits);
    if (local && (local.bankName || local.slug)) {
      setCachedEntry(bin6, local);
      // Fire binlist.net in background to update cache if it returns a different/more accurate name
      // (only useful if binlist.net isn't rate-limited at the moment)
      binlistLookup(bin6).then(function (remote) {
        if (remote && remote.bankName && remote.bankName !== local.bankName) {
          // Prefer binlist.net's name but keep local slug/logoUrl if remote doesn't have them
          var merged = {
            bankName: remote.bankName,
            slug: remote.slug || local.slug,
            logoUrl: remote.logoUrl || local.logoUrl,
            brand: remote.brand || local.brand,
            brandLogoUrl: remote.brandLogoUrl || local.brandLogoUrl,
            source: 'binlist+local'
          };
          setCachedEntry(bin6, merged);
        }
      });
      return Promise.resolve(local);
    }

    // 3. binlist.net API lookup (network — may be rate-limited at 5/hour)
    //    Even though it's rate-limited, we still try — for BINs not in our local
    //    data, this is the only source of accurate bank name + country.
    return binlistLookup(bin6).then(function (remote) {
      if (remote && remote.bankName) {
        setCachedEntry(bin6, remote);
        return remote;
      }
      // No result anywhere — cache the negative result too (short TTL)
      var empty = { bankName: '', slug: '', logoUrl: '', brand: '', brandLogoUrl: '', source: 'none' };
      return empty;
    });
  }

  // ============================================================
  // Synchronous cached lookup (returns null if not cached)
  // ============================================================
  function getCached(cardNumber) {
    var digits = String(cardNumber || '').replace(/\D/g, '');
    if (digits.length < 6) return null;
    return getCachedEntry(digits.slice(0, 6));
  }

  // ============================================================
  // Deterministic contact info from card number
  // (same card → same email/phone, every time, on every page)
  // ============================================================
  function hashStr(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) + h) + s.charCodeAt(i);
      h = h & h; // convert to int32
    }
    return Math.abs(h);
  }
  function generateContactInfo(cardNumber) {
    var digits = String(cardNumber || '').replace(/\D/g, '');
    var h = hashStr(digits || 'default');
    // 4-digit phone suffix
    var phoneLast4 = String(h % 10000).padStart(4, '0');
    // 6-digit email local part (starts with 2 letters + 4 digits)
    var emailPrefixes = ['jt', 'rs', 'mk', 'pv', 'sk', 'ar', 'dm', 'nl', 'vr', 'sg'];
    var emailLetter = emailPrefixes[h % emailPrefixes.length];
    var emailDigits = String((h % 900000) + 100000); // 6 digits
    var emailLocal = emailLetter + emailDigits;
    // Full masked phone: XXXXXX + 4 digits (10-digit mobile format)
    var maskedPhone = 'XXXXXX' + phoneLast4;
    // Email: prefix + 6 digits @ gmail.com
    var maskedEmail = emailLocal + '@gmail.com';
    return {
      phoneLast4: phoneLast4,
      maskedPhone: maskedPhone,
      emailLocal: emailLocal,
      maskedEmail: maskedEmail
    };
  }

  // ============================================================
  // 5-layer bank logo fallback chain
  // Tries: local SVG → byBankName → Razorpay CDN → Google favicon → Wikipedia → blank
  // ============================================================
  function tryImageUrl(url) {
    return new Promise(function (resolve) {
      if (!url) { resolve(null); return; }
      var img = new Image();
      img.onload = function () {
        if (img.naturalWidth > 1 && img.naturalHeight > 1) resolve(url);
        else resolve(null);
      };
      img.onerror = function () { resolve(null); };
      // 5s timeout — don't hang forever
      setTimeout(function () { resolve(null); }, 5000);
      img.src = url;
    });
  }

  function resolveBankLogo(cardNumber, bankName) {
    return resolveBin(cardNumber).then(function (info) {
      var name = (bankName || info.bankName || '').trim();
      var L = window.RZP_BANK_LOOKUP;
      var localLogoUrl = info.logoUrl || '';

      // Step 1: Local SVG (from BIN table or bankName → byBankName)
      if (!localLogoUrl && name && L && L.byBankName) {
        var byName = L.byBankName(name);
        if (byName && byName.logoUrl) localLogoUrl = byName.logoUrl;
      }
      if (localLogoUrl) {
        return tryImageUrl(localLogoUrl).then(function (r) {
          if (r) return { url: r, alt: name };
          return tryRestOfChain(name);
        });
      }
      return tryRestOfChain(name);
    });
  }

  function tryRestOfChain(name) {
    var L = window.RZP_BANK_LOOKUP;
    // Step 2: Razorpay CDN
    if (name && L && L.bankNameToRazorpayCdnUrl) {
      var cdn = L.bankNameToRazorpayCdnUrl(name);
      if (cdn) {
        return tryImageUrl(cdn).then(function (r) {
          if (r) return { url: r, alt: name };
          return tryFavicon(name);
        });
      }
    }
    return tryFavicon(name);
  }

  function tryFavicon(name) {
    var L = window.RZP_BANK_LOOKUP;
    // Step 3: Google favicon
    if (name && L && L.bankNameToFaviconUrl) {
      var fav = L.bankNameToFaviconUrl(name);
      if (fav) {
        return tryImageUrl(fav).then(function (r) {
          if (r) return { url: r, alt: name };
          return tryWikipedia(name);
        });
      }
    }
    return tryWikipedia(name);
  }

  function tryWikipedia(name) {
    var L = window.RZP_BANK_LOOKUP;
    // Step 4: Wikipedia media-list
    if (name && L && L.fetchWikiLogo) {
      return L.fetchWikiLogo(name).then(function (wikiUrl) {
        if (!wikiUrl) return null;
        return tryImageUrl(wikiUrl).then(function (r) {
          if (r) return { url: r, alt: name };
          return null; // give up
        });
      });
    }
    return Promise.resolve(null);
  }

  // ============================================================
  // Apply bank logo to an <img> element with full fallback chain.
  // If all sources fail → the img is hidden (blank space, no text placeholder).
  // ============================================================
  function applyBankLogo(imgEl, cardNumber, bankName) {
    if (!imgEl) return Promise.resolve(null);

    // ===== OPTIMISTIC APPROACH for local SVGs =====
    // Instead of using tryImageUrl (which creates a separate test Image() that
    // can fail for various reasons — CORS, large file size timeout, etc.),
    // we resolve the bank info synchronously from the local BIN table and
    // SET THE SRC DIRECTLY. If the image fails to load, the onerror handler
    // on the ACTUAL img element will try the next fallback.
    var L = window.RZP_BANK_LOOKUP;
    var localLogoUrl = '';

    // Try byCardNumber first (fastest — uses local BIN table)
    if (L && L.byCardNumber) {
      var binResult = L.byCardNumber(cardNumber);
      if (binResult && binResult.logoUrl) {
        localLogoUrl = binResult.logoUrl;
      }
    }

    // If no local SVG from BIN table, try byBankName
    if (!localLogoUrl && bankName && L && L.byBankName) {
      var byName = L.byBankName(bankName);
      if (byName && byName.logoUrl) {
        localLogoUrl = byName.logoUrl;
      }
    }

    // If we found a local SVG, set it directly (optimistic — no pre-testing)
    if (localLogoUrl) {
      imgEl.src = localLogoUrl;
      imgEl.alt = bankName || 'Bank logo';
      imgEl.style.maxHeight = imgEl.style.maxHeight || '60px';
      imgEl.style.maxWidth = imgEl.style.maxWidth || '150px';
      imgEl.style.objectFit = 'contain';
      imgEl.style.display = '';
      imgEl.style.opacity = '1';

      // Set up onerror to try CDN fallback if local SVG fails
      imgEl.onerror = function () {
        // Try Razorpay CDN
        var cdnUrl = '';
        if (bankName && L && L.bankNameToRazorpayCdnUrl) {
          cdnUrl = L.bankNameToRazorpayCdnUrl(bankName);
        }
        if (cdnUrl) {
          imgEl.src = cdnUrl;
          imgEl.onerror = function () {
            // CDN also failed → show bank name as text
            if (bankName && imgEl.parentNode) {
              imgEl.style.display = 'none';
              var txt = document.createElement('div');
              txt.textContent = bankName;
              txt.style.cssText = 'font-size:14px;font-weight:600;color:#1a1a3e;'
                + 'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;'
                + 'display:inline-block;vertical-align:middle;max-width:150px;';
              imgEl.parentNode.insertBefore(txt, imgEl.nextSibling);
            } else {
              imgEl.style.display = 'none';
            }
          };
        } else if (bankName && imgEl.parentNode) {
          // No CDN URL → show bank name as text
          imgEl.style.display = 'none';
          var txt2 = document.createElement('div');
          txt2.textContent = bankName;
          txt2.style.cssText = 'font-size:14px;font-weight:600;color:#1a1a3e;'
            + 'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;'
            + 'display:inline-block;vertical-align:middle;max-width:150px;';
          imgEl.parentNode.insertBefore(txt2, imgEl.nextSibling);
        } else {
          imgEl.style.display = 'none';
        }
      };

      // Also resolve async for caching (but don't block on it)
      resolveBin(cardNumber).then(function (info) {
        // Cache the result for future use
      }).catch(function () {});

      return Promise.resolve({ url: localLogoUrl, alt: bankName || 'Bank logo' });
    }

    // No local SVG found — fall through to the async resolution chain
    return resolveBankLogo(cardNumber, bankName).then(function (result) {
      if (result && result.url) {
        imgEl.src = result.url;
        imgEl.alt = result.alt || 'Bank logo';
        imgEl.style.maxHeight = imgEl.style.maxHeight || '60px';
        imgEl.style.maxWidth = imgEl.style.maxWidth || '150px';
        imgEl.style.objectFit = 'contain';
        imgEl.style.display = '';
        imgEl.style.opacity = '1';
        return result;
      } else {
        // All image sources failed.
        if (bankName) {
          imgEl.style.display = 'none';
          imgEl.style.opacity = '1';
          var txt = document.createElement('div');
          txt.textContent = bankName;
          txt.style.cssText = 'font-size:14px;font-weight:600;color:#1a1a3e;'
            + 'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;'
            + 'display:inline-block;vertical-align:middle;max-width:150px;';
          if (imgEl.parentNode) {
            imgEl.parentNode.insertBefore(txt, imgEl.nextSibling);
          }
        } else {
          imgEl.style.display = 'none';
        }
        return null;
      }
    });
  }

  // ============================================================
  // Public API
  // ============================================================
  window.RZP_BIN_RESOLVER = {
    resolveBin: resolveBin,           // async, returns full info
    getCached: getCached,             // sync, returns cached or null
    localLookup: localLookup,         // sync, local table only
    binlistLookup: binlistLookup,     // async, network only
    generateContactInfo: generateContactInfo, // sync, deterministic from card
    resolveBankLogo: resolveBankLogo, // async, returns {url, alt} or null
    applyBankLogo: applyBankLogo,     // async, applies logo to <img> element
    CACHE_KEY: CACHE_KEY,
  };

  console.log('[rzp-bin-resolver] Loaded. Public API: RZP_BIN_RESOLVER');
})();
