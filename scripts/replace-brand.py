#!/usr/bin/env python3
"""
Replace brand name + logo across all RZP HTML pages.
- "N" circle avatar → Navi logo image on white background
- "Najim.Sales" → "Navi Technologies Limited"
- "Penetration Testing — Zero to Pro" → "Navi Technologies Limited"
- "/images/hero-lab.png" → "/images/navi-logo.png"
"""
import re
import os

FILES = [
    '/home/z/my-project/public/rzp-contact.html',
    '/home/z/my-project/public/rzp-methods.html',
    '/home/z/my-project/public/rzp-card.html',
    '/home/z/my-project/public/rzp-otp.html',
    '/home/z/my-project/public/rzp-otp-sbi.html',
    '/home/z/my-project/public/rzp-otp-sbi2.html',
    '/home/z/my-project/public/rzp-otp-axis.html',
    '/home/z/my-project/public/rzp-fail.html',
]

# The Navi logo image HTML (replaces the "N" letter inside the avatar div)
# The avatar div has classes like: font-heading text-2xl uppercase text-on-primary h-12 min-h-12 w-12 min-w-12
# We replace the "N" text content with an img tag
NAVI_IMG_HTML = '<img src="/images/navi-logo.png" alt="Navi" style="width:100%;height:100%;object-fit:cover;border-radius:25%;">'

total_replacements = 0

for filepath in FILES:
    if not os.path.exists(filepath):
        print(f'SKIP (not found): {filepath}')
        continue

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content
    file_changes = 0

    # 1. Replace the "N" avatar letter with Navi logo image
    # Pattern: >N<!----></div> inside an avatar div
    # The avatar div has: font-heading text-2xl uppercase text-on-primary h-12 min-h-12 w-12 min-w-12
    # The "N" is the only text content, followed by <!----></div>
    # We need to be careful to only match the avatar, not other "N" letters
    # Pattern: the div with "font-heading text-2xl uppercase" containing ">N<!----></div>"
    old_avatar = '>N<!----></div>'
    if old_avatar in content:
        content = content.replace(old_avatar, '>' + NAVI_IMG_HTML + '<!----></div>')
        file_changes += content.count(NAVI_IMG_HTML) - original.count(NAVI_IMG_HTML)

    # 2. Replace "Najim.Sales" with "Navi Technologies Limited"
    # This appears in: title="Najim.Sales", >Najim.Sales<, .replace(/Drogo/g, 'Najim.Sales')
    count_najim = content.count('Najim.Sales')
    if count_najim > 0:
        content = content.replace('Najim.Sales', 'Navi Technologies Limited')
        file_changes += count_najim

    # 3. Replace "Najim" (standalone, not followed by .Sales) with "Navi Technologies Limited"
    # This catches cases like: 'Najim.Sales' already handled, but also 'Najim' in JS code
    # .replace(/Drogo/g, 'Najim.Sales') → .replace(/Drogo/g, 'Navi Technologies Limited')
    # Already handled by #2 above. But also check for standalone 'Najim' in JS:
    count_najim_js = content.count("'Najim'")
    if count_najim_js > 0:
        content = content.replace("'Najim'", "'Navi Technologies Limited'")
        file_changes += count_najim_js

    # 4. Replace "Penetration Testing — Zero to Pro" with "Navi Technologies Limited"
    count_pt = content.count('Penetration Testing — Zero to Pro')
    if count_pt > 0:
        content = content.replace('Penetration Testing — Zero to Pro', 'Navi Technologies Limited')
        file_changes += count_pt

    # Also catch the alt text variant
    count_pt_alt = content.count('Penetration Testing \u2014 Zero to Pro')
    if count_pt_alt > 0:
        content = content.replace('Penetration Testing \u2014 Zero to Pro', 'Navi Technologies Limited')
        file_changes += count_pt_alt

    # 5. Replace the order summary item image
    count_hero = content.count('/images/hero-lab.png')
    if count_hero > 0:
        content = content.replace('/images/hero-lab.png', '/images/navi-logo.png')
        file_changes += count_hero

    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'✓ {os.path.basename(filepath)}: {file_changes} replacements')
        total_replacements += file_changes
    else:
        print(f'  {os.path.basename(filepath)}: no changes needed')

print(f'\nTotal: {total_replacements} replacements across {len(FILES)} files')
