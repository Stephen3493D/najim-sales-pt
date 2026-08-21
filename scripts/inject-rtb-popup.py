#!/usr/bin/env python3
"""
Inject the RTB (Razorpay Trusted Business) detail popup into all 3 RZP checkout pages.

When the RTB badge is clicked, a bottom sheet slides up showing:
  - Big RTB logo (shining shield image from Razorpay CDN)
  - Merchant name ("Navi Technologies Limited")
  - "Razorpay Trusted Business" green badge
  - 3 verified sections with green shield SVG icons:
    1. "Verified Business" / "Verified for authenticity"
    2. "Secure Payments" / "Razorpay's risk system ensures secure payment protection from fraud"
    3. "Prompt Support" / "Ensures that disputes are handled diligently"

The HTML + CSS structure is extracted from the original Razorpay checkout source code.
The slide-up animation is a standard bottom sheet (400ms cubic-bezier).
"""
import os

# The green shield SVG (used for all 3 verified sections — exact copy from reference)
SHIELD_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"><path fill="currentColor" d="m12 1 8.217 1.826a1 1 0 0 1 .783.976v9.987a6 6 0 0 1-2.672 4.992L12 23l-6.328-4.219A6 6 0 0 1 3 13.79V3.802a1 1 0 0 1 .783-.976zm0 2.049L5 4.604v9.185a4 4 0 0 0 1.781 3.328L12 20.597l5.219-3.48A4 4 0 0 0 19 13.79V4.604z"></path><path fill="currentColor" d="M18 8.213 16.72 7l-5.88 5.573-2.56-2.426L7 11.36 10.84 15z"></path></svg>'

# The RTB detail popup HTML — injected at the end of <body> in each page
# Uses the exact same CSS classes + structure as the reference source code,
# wrapped in a slide-up bottom sheet with a dark backdrop.
RTB_POPUP_HTML = f'''
<!-- ===== RTB Detail Popup (slide-up bottom sheet) ===== -->
<div id="rtb-popup-overlay" style="display:none;position:fixed;inset:0;z-index:300;background:rgba(0,0,0,0.6);opacity:0;transition:opacity 0.4s ease;"></div>
<div id="rtb-popup-sheet" style="display:none;position:fixed;bottom:0;left:0;right:0;z-index:301;background:#FFFFFF;border-top-left-radius:12px;border-top-right-radius:12px;box-shadow:0 -10px 40px rgba(0,0,0,0.15);max-width:420px;margin:0 auto;padding:32px 24px 24px;transform:translateY(100%);transition:transform 0.4s cubic-bezier(0.22,1,0.36,1);font-family:inherit;">
  <!-- Close button (top-right X) -->
  <button id="rtb-popup-close" type="button" aria-label="Close" style="position:absolute;right:0;top:0;z-index:10;width:40px;height:40px;display:flex;align-items:center;justify-content:center;background:transparent;border:none;color:#0B1437;cursor:pointer;padding:0;">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 16 16" width="14" height="14"><path stroke="currentColor" stroke-width="1.13" d="m1 1 4 4m0 0 4 4M5 5l4-4M5 5 1 9"></path></svg>
  </button>

  <!-- Scrollable content -->
  <div style="position:relative;max-height:calc(100vh - 80px);overflow:auto;padding:0;margin:0 auto;max-width:340px;">

    <!-- Big RTB logo (shining shield) -->
    <div style="display:flex;justify-content:center;margin-bottom:24px;">
      <img src="https://checkout-static-next.razorpay.com/build/assets/images/rtb.f4f28384.png" alt="Razorpay Trusted Business" style="width:80px;height:80px;object-fit:contain;" />
    </div>

    <!-- Merchant name + RTB badge -->
    <div style="display:flex;flex-direction:column;align-items:center;gap:8px;margin-bottom:32px;">
      <span style="font-size:20px;font-weight:600;color:#0B1437;line-height:1.3;">Navi Technologies Limited</span>
      <span style="self-start;border-radius:8px;background:#e2f4f3;padding:4px 8px;font-size:12px;font-weight:400;color:#059669;">Razorpay Trusted Business</span>
    </div>

    <!-- Verified section 1: Verified Business -->
    <div style="display:flex;gap:4px;margin-bottom:24px;">
      <div style="margin-left:4px;min-width:28px;">
        <span style="display:inline-flex;height:16px;width:16px;margin-top:4px;color:#059669;">{SHIELD_SVG}</span>
      </div>
      <div style="margin-left:4px;display:flex;flex-direction:column;">
        <div style="font-size:16px;font-weight:600;color:#0B1437;">Verified Business</div>
        <div style="font-size:16px;color:rgba(11,20,55,0.55);">Verified for authenticity</div>
      </div>
    </div>

    <!-- Verified section 2: Secure Payments -->
    <div style="display:flex;gap:4px;margin-bottom:24px;">
      <div style="margin-left:4px;min-width:28px;">
        <span style="display:inline-flex;height:16px;width:16px;margin-top:4px;color:#059669;">{SHIELD_SVG}</span>
      </div>
      <div style="margin-left:4px;display:flex;flex-direction:column;">
        <div style="font-size:16px;font-weight:600;color:#0B1437;">Secure Payments</div>
        <div style="font-size:16px;color:rgba(11,20,55,0.55);">Razorpay\\'s risk system ensures secure payment protection from fraud</div>
      </div>
    </div>

    <!-- Verified section 3: Prompt Support -->
    <div style="display:flex;gap:4px;margin-bottom:24px;">
      <div style="margin-left:4px;min-width:28px;">
        <span style="display:inline-flex;height:16px;width:16px;margin-top:4px;color:#059669;">{SHIELD_SVG}</span>
      </div>
      <div style="margin-left:4px;display:flex;flex-direction:column;">
        <div style="font-size:16px;font-weight:600;color:#0B1437;">Prompt Support</div>
        <div style="font-size:16px;color:rgba(11,20,55,0.55);">Ensures that disputes are handled diligently</div>
      </div>
    </div>

  </div>
</div>

<!-- RTB popup JS -->
<script>
(function() {{
  var overlay = document.getElementById('rtb-popup-overlay');
  var sheet = document.getElementById('rtb-popup-sheet');
  var closeBtn = document.getElementById('rtb-popup-close');
  if (!overlay || !sheet) return;

  function openRtbPopup() {{
    overlay.style.display = 'block';
    sheet.style.display = 'block';
    // Force reflow so the transition works
    void overlay.offsetHeight;
    overlay.style.opacity = '1';
    sheet.style.transform = 'translateY(0)';
  }}

  function closeRtbPopup() {{
    overlay.style.opacity = '0';
    sheet.style.transform = 'translateY(100%)';
    setTimeout(function() {{
      overlay.style.display = 'none';
      sheet.style.display = 'none';
    }}, 400);
  }}

  // Make the RTB badge clickable
  var badge = document.querySelector('[data-testid="rtb-badge"]');
  if (badge) {{
    badge.style.cursor = 'pointer';
    badge.addEventListener('click', function(e) {{
      e.preventDefault();
      e.stopPropagation();
      openRtbPopup();
    }});
  }}

  // Close on X button
  if (closeBtn) {{
    closeBtn.addEventListener('click', function(e) {{
      e.preventDefault();
      e.stopPropagation();
      closeRtbPopup();
    }});
  }}

  // Close on backdrop click
  overlay.addEventListener('click', function(e) {{
    if (e.target === overlay) {{
      closeRtbPopup();
    }}
  }});
}})();
</script>
'''

PAGES = [
    '/home/z/my-project/public/rzp-contact.html',
    '/home/z/my-project/public/rzp-methods.html',
    '/home/z/my-project/public/rzp-card.html',
]

total = 0
for filepath in PAGES:
    if not os.path.exists(filepath):
        print(f'SKIP: {filepath}')
        continue

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    if 'rtb-popup-overlay' in content:
        print(f'  {os.path.basename(filepath)}: already has RTB popup (skipping)')
        continue

    # Inject before </body>
    if '</body>' in content:
        content = content.replace('</body>', RTB_POPUP_HTML + '\n</body>')
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'✓ {os.path.basename(filepath)}: injected RTB popup')
        total += 1
    else:
        print(f'✗ {os.path.basename(filepath)}: no </body> tag found!')

print(f'\nTotal: {total} popups injected')
