#!/usr/bin/env python3
"""
Fix 3 issues:
1. Restore course name in order summary (rzp-contact, rzp-methods, rzp-card)
   - Order summary item image: /images/navi-logo.png → /images/hero-lab.png
   - Order summary item alt: "Navi Technologies Limited" → "Penetration Testing — Zero to Pro"
   - Order summary item text: "Navi Technologies Limited" → "Penetration Testing — Zero to Pro"
   - Merchant header stays as "Navi Technologies Limited" + Navi logo (unchanged)

2. Fix merchant name in rzp-otp.html (Wibmo OTP page)
   - Find any remaining "najim.sales" or "Najim.Sales" → "Navi Technologies Limited"

3. Bank logo fix — handled separately in rzp-bank-lookup.js + OTP HTML files
"""
import os

# Issue 1: Restore course name in order summary
CHECKOUT_PAGES = [
    '/home/z/my-project/public/rzp-contact.html',
    '/home/z/my-project/public/rzp-methods.html',
    '/home/z/my-project/public/rzp-card.html',
    '/home/z/my-project/public/rzp-otp.html',     # RZP OTP overlay also has order summary
    '/home/z/my-project/public/rzp-fail.html',    # Fail page also has order summary
]

# The order summary item image has: src="/images/navi-logo.png" alt="Navi Technologies Limited"
# We need to change it to: src="/images/hero-lab.png" alt="Penetration Testing — Zero to Pro"
# BUT only in the order summary, NOT in the merchant header avatar

# The order summary image is distinguishable by:
# - It has class "aspect-square shrink-0 rounded-full border-[0.5px] border-primary-950/10 bg-surface-0 object-cover h-10 w-10"
# - The merchant avatar has class "font-heading text-2xl uppercase text-on-primary h-12 min-h-12 w-12 min-w-12"

# The order summary text is distinguishable by:
# - It's inside <p class="text-left line-clamp-2 font-medium text-primary-950 d:text-sm">
# - The merchant name is inside <div class="max-w-full font-heading text-2xl font-semibold text-on-primary truncate">

COURSE_NAME = 'Penetration Testing — Zero to Pro'
COURSE_IMG = '/images/hero-lab.png'

total_changes = 0

for filepath in CHECKOUT_PAGES:
    if not os.path.exists(filepath):
        print(f'SKIP (not found): {filepath}')
        continue

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content
    changes = 0

    # 1. Order summary item image: replace navi-logo.png with hero-lab.png
    # Pattern: src="/images/navi-logo.png" alt="Navi Technologies Limited"
    # (this only appears in the order summary, not the merchant avatar which uses a different alt)
    old_img = 'src="/images/navi-logo.png" alt="Navi Technologies Limited"'
    new_img = f'src="{COURSE_IMG}" alt="{COURSE_NAME}"'
    if old_img in content:
        count = content.count(old_img)
        content = content.replace(old_img, new_img)
        changes += count
        print(f'  {os.path.basename(filepath)}: replaced {count} order summary image(s)')

    # 2. Order summary item text: replace the <p> tag content
    # Pattern: >Navi Technologies Limited <!----><!----></p>
    # (this is the order summary item name, NOT the merchant name which is in a <div>)
    old_text = '>Navi Technologies Limited <!----><!----></p>'
    new_text = f'>{COURSE_NAME} <!----><!----></p>'
    if old_text in content:
        count = content.count(old_text)
        content = content.replace(old_text, new_text)
        changes += count
        print(f'  {os.path.basename(filepath)}: replaced {count} order summary text(s)')

    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        total_changes += changes
    else:
        print(f'  {os.path.basename(filepath)}: no order summary changes needed')

print(f'\nIssue 1 total: {total_changes} replacements')

# Issue 2: Fix merchant name in rzp-otp.html
print('\n--- Issue 2: Fix rzp-otp.html merchant name ---')
otp_file = '/home/z/my-project/public/rzp-otp.html'
if os.path.exists(otp_file):
    with open(otp_file, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content
    changes = 0

    # Check for any remaining "najim.sales" or "Najim.Sales" or "Najim" references
    for old_name in ['Najim.Sales', 'najim.sales', 'Najim', 'najim']:
        if old_name in content:
            count = content.count(old_name)
            content = content.replace(old_name, 'Navi Technologies Limited')
            changes += count
            print(f'  rzp-otp.html: replaced {count} "{old_name}" → "Navi Technologies Limited"')

    if content != original:
        with open(otp_file, 'w', encoding='utf-8') as f:
            f.write(content)
        total_changes += changes
    else:
        print(f'  rzp-otp.html: no merchant name changes needed (already Navi)')

print(f'\nTotal changes: {total_changes}')
