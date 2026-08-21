#!/usr/bin/env python3
"""
Inject the 'Razorpay Trusted Business' badge into the 3 RZP checkout pages.

The badge HTML is extracted from the original Razorpay checkout source code
(Pasted Content_1787240856028.txt) — it's the exact same HTML + CSS classes
used by Razorpay in production.

The badge goes INSIDE the merchantName div, right after the merchant name div:
  <div data-testid="merchantName" ...>
    <div ...>Navi Technologies Limited</div>
    <button data-testid="rtb-badge" ...>  ← INJECTED HERE
      <img src="...rtb.f4f28384.png" .../>
      <span class="font-medium">Razorpay Trusted Business</span>
      <div data-testid="rtb-badge-detail" ...>...</div>
    </button>
  </div>
"""
import os

# The exact RTB badge HTML from the reference source code
RTB_BADGE_HTML = '<button data-testid="rtb-badge" class="group mx-1 flex h-5 w-fit shrink-0 cursor-default items-center rounded-full bg-on-primary/5 px-2 text-xs text-on-primary"><!----><!----><!----><!----><!----><!----><img data-testid="" src="https://checkout-static-next.razorpay.com/build/assets/images/rtb.f4f28384.png" alt="" class="object-contain -ml-3 h-4 w-4 mr-1"><!----> <span class="font-medium">Razorpay Trusted Business</span><!----> <div data-testid="rtb-badge-detail" class="group-hover:scale-1 pointer-events-none absolute left-0 top-full z-10 -mt-2 hidden w-[22rem] -translate-y-2 scale-95 cursor-auto whitespace-normal rounded-xl pt-2 opacity-0 shadow-md transition-all group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 d:block"><div class="rounded-xl bg-surface-0 p-4 pb-9 text-left"><!----></div></div></button>'

# The pages to inject the badge into
PAGES = [
    '/home/z/my-project/public/rzp-contact.html',
    '/home/z/my-project/public/rzp-methods.html',
    '/home/z/my-project/public/rzp-card.html',
]

# The pattern to find: the merchant name div followed by empty placeholders,
# then the closing </div> of merchantName.
# In our pages, the structure is:
#   title="Navi Technologies Limited">Navi Technologies Limited</div><!----> <!----></div>
# We need to insert the badge between </div> and <!----> <!----></div>
# Result:
#   title="Navi Technologies Limited">Navi Technologies Limited</div><!----> {BADGE} <!----></div>

# More precise: the merchant name div ends with:
#   >Navi Technologies Limited</div>
# followed by whitespace + <!----> + whitespace + <!---->
# followed by </div> (closing merchantName div)
#
# We replace the first <!----> after the merchant name div with the badge.

OLD_PATTERN = '>Navi Technologies Limited</div><!----> <!---->'
NEW_PATTERN = '>Navi Technologies Limited</div><!----> ' + RTB_BADGE_HTML + ' <!---->'

total_changes = 0

for filepath in PAGES:
    if not os.path.exists(filepath):
        print(f'SKIP (not found): {filepath}')
        continue

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    if OLD_PATTERN in content:
        count = content.count(OLD_PATTERN)
        content = content.replace(OLD_PATTERN, NEW_PATTERN)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'✓ {os.path.basename(filepath)}: injected {count} RTB badge(s)')
        total_changes += count
    elif RTB_BADGE_HTML in content:
        print(f'  {os.path.basename(filepath)}: already has RTB badge (skipping)')
    else:
        print(f'✗ {os.path.basename(filepath)}: pattern not found!')

print(f'\nTotal: {total_changes} badges injected')
