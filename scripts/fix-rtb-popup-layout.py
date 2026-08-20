#!/usr/bin/env python3
"""
Fix 3 issues with the RTB detail popup:

1. BIG LOGO BLURRED + WRONG POSITION:
   - Was: centered 80x80 img (blurry — small PNG scaled up)
   - Fix: Use the Navi logo image (48x48, sharp) on the LEFT side,
     with merchant name + RTB badge on the RIGHT (same layout as the header)

2. HEADER LAYOUT:
   - Was: centered logo, centered name+badge (stacked vertically)
   - Fix: Logo left, name+badge right (horizontal flex row, same as header)

3. SHIELD ICONS CUT OFF:
   - Was: SVG is 24x24 but container is height:16px, width:16px (overflow hidden)
   - Fix: Container is 28x28 (min-width:28px), SVG displays at full 24x24
"""
import os

# The green shield SVG — used for all 3 verified sections (24x24, full size)
SHIELD_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" style="display:block;"><path fill="currentColor" d="m12 1 8.217 1.826a1 1 0 0 1 .783.976v9.987a6 6 0 0 1-2.672 4.992L12 23l-6.328-4.219A6 6 0 0 1 3 13.79V3.802a1 1 0 0 1 .783-.976zm0 2.049L5 4.604v9.185a4 4 0 0 0 1.781 3.328L12 20.597l5.219-3.48A4 4 0 0 0 19 13.79V4.604z"></path><path fill="currentColor" d="M18 8.213 16.72 7l-5.88 5.573-2.56-2.426L7 11.36 10.84 15z"></path></svg>'

# The new popup content — replaces the old scrollable content div
# Key changes:
# 1. Logo is Navi logo (48x48, sharp, not blurry) on the LEFT
# 2. Name + RTB badge on the RIGHT (horizontal flex row)
# 3. Shield icons use full 24x24 size in a 28px container (no cutting)
NEW_CONTENT = f'''    <!-- Header: Navi logo (left) + merchant name + RTB badge (right) -->
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:32px;">
      <!-- Navi logo (sharp, 48x48, white bg) -->
      <img src="/images/navi-logo.png" alt="Navi" style="width:48px;height:48px;object-fit:cover;border-radius:25%;flex-shrink:0;" />
      <!-- Merchant name + RTB badge -->
      <div style="display:flex;flex-direction:column;gap:6px;overflow:hidden;">
        <span style="font-size:20px;font-weight:600;color:#0B1437;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Navi Technologies Limited</span>
        <span style="display:inline-flex;align-items:center;gap:4px;border-radius:8px;background:#e2f4f3;padding:4px 8px;font-size:12px;font-weight:400;color:#059669;width:fit-content;">
          <img src="https://checkout-static-next.razorpay.com/build/assets/images/rtb.f4f28384.png" alt="" style="width:14px;height:14px;object-fit:contain;" />
          Razorpay Trusted Business
        </span>
      </div>
    </div>

    <!-- Verified section 1: Verified Business -->
    <div style="display:flex;gap:8px;margin-bottom:24px;align-items:flex-start;">
      <div style="min-width:28px;flex-shrink:0;padding-top:2px;">
        <span style="display:inline-flex;color:#059669;">{SHIELD_SVG}</span>
      </div>
      <div style="display:flex;flex-direction:column;">
        <div style="font-size:16px;font-weight:600;color:#0B1437;">Verified Business</div>
        <div style="font-size:16px;color:rgba(11,20,55,0.55);">Verified for authenticity</div>
      </div>
    </div>

    <!-- Verified section 2: Secure Payments -->
    <div style="display:flex;gap:8px;margin-bottom:24px;align-items:flex-start;">
      <div style="min-width:28px;flex-shrink:0;padding-top:2px;">
        <span style="display:inline-flex;color:#059669;">{SHIELD_SVG}</span>
      </div>
      <div style="display:flex;flex-direction:column;">
        <div style="font-size:16px;font-weight:600;color:#0B1437;">Secure Payments</div>
        <div style="font-size:16px;color:rgba(11,20,55,0.55);">Razorpay's risk system ensures secure payment protection from fraud</div>
      </div>
    </div>

    <!-- Verified section 3: Prompt Support -->
    <div style="display:flex;gap:8px;margin-bottom:24px;align-items:flex-start;">
      <div style="min-width:28px;flex-shrink:0;padding-top:2px;">
        <span style="display:inline-flex;color:#059669;">{SHIELD_SVG}</span>
      </div>
      <div style="display:flex;flex-direction:column;">
        <div style="font-size:16px;font-weight:600;color:#0B1437;">Prompt Support</div>
        <div style="font-size:16px;color:rgba(11,20,55,0.55);">Ensures that disputes are handled diligently</div>
      </div>
    </div>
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

    # Find the old scrollable content section and replace it
    # It starts with: <!-- Scrollable content --> ... <!-- Big RTB logo
    # and ends with: the closing </div> of the scrollable content div
    # (right before </div> that closes rtb-popup-sheet)

    # Pattern: from "<!-- Scrollable content -->" to the closing "</div>"
    # that comes before "</div>\n\n<!-- RTB popup JS -->"
    old_start = content.find('<!-- Scrollable content -->')
    if old_start == -1:
        print(f'  {os.path.basename(filepath)}: no scrollable content found (already fixed?)')
        continue

    # Find the end — the closing </div> of the scrollable content
    # It's the </div> right before "\n</div>\n\n<!-- RTB popup JS -->"
    rtb_js_idx = content.find('<!-- RTB popup JS -->', old_start)
    if rtb_js_idx == -1:
        print(f'  {os.path.basename(filepath)}: no RTB popup JS found')
        continue

    # Find the </div> before the RTB popup JS section
    # The structure is:
    #   </div>   ← closes scrollable content
    # </div>     ← closes rtb-popup-sheet
    # <blank>
    # <!-- RTB popup JS -->
    # So we need to find the last </div> before "\n</div>\n\n<!-- RTB popup JS -->"
    search_end = rtb_js_idx
    # Find "  </div>\n</div>\n\n<!-- RTB popup JS -->" pattern
    close_pattern = '  </div>\n</div>\n\n<!-- RTB popup JS -->'
    close_idx = content.rfind(close_pattern, old_start, rtb_js_idx + 100)
    if close_idx == -1:
        # Try alternative patterns
        close_pattern = '</div>\n</div>\n\n<!-- RTB popup JS -->'
        close_idx = content.rfind(close_pattern, old_start, rtb_js_idx + 100)

    if close_idx == -1:
        print(f'  {os.path.basename(filepath)}: could not find end of scrollable content')
        continue

    # The old content is from old_start to close_idx (the start of the closing </div>)
    old_content = content[old_start:close_idx]

    # Build the new scrollable content div
    new_scrollable = f'<!-- Scrollable content -->\n  <div style="position:relative;max-height:calc(100vh - 80px);overflow:auto;padding:0;margin:0 auto;max-width:340px;">\n\n{NEW_CONTENT}\n  '

    content = content[:old_start] + new_scrollable + content[close_idx:]

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'✓ {os.path.basename(filepath)}: fixed RTB popup (logo left, shields full size)')
    total += 1

print(f'\nTotal: {total} pages fixed')
