#!/usr/bin/env python3
"""
Add rzp-bin-data.js script tag BEFORE rzp-bank-lookup.js in all HTML pages
that load rzp-bank-lookup.js.

The bundled BIN data file (6,568 worldwide BIN entries from open source
binlist/data repo) must be loaded BEFORE rzp-bank-lookup.js so that
window.RZP_BIN_DATA is available when byCardNumber() runs.
"""

import os
import re
from pathlib import Path

PAGES = [
    'public/rzp-otp.html',
    'public/rzp-otp-axis.html',
    'public/rzp-otp-icici.html',
    'public/rzp-otp-kotak.html',
    'public/rzp-otp-sbi.html',
    'public/rzp-otp-sbi2.html',
    'public/rzp-otp-sbicard.html',
    'public/rzp-card.html',
]

DATA_SCRIPT_TAG = '<script src="/rzp-bin-data.js"></script>'
LOOKUP_SCRIPT_TAG = '<script src="/rzp-bank-lookup.js"></script>'


def update_page(page_path):
    path = Path(page_path)
    if not path.exists():
        print(f"SKIP (not found): {page_path}")
        return False
    content = path.read_text(encoding='utf-8')
    if 'rzp-bin-data.js' in content:
        print(f"ALREADY HAS data script: {page_path}")
        return False
    if LOOKUP_SCRIPT_TAG not in content:
        print(f"NO lookup script tag found in: {page_path}")
        return False
    # Insert rzp-bin-data.js BEFORE rzp-bank-lookup.js
    new_content = content.replace(
        LOOKUP_SCRIPT_TAG,
        DATA_SCRIPT_TAG + '\n' + LOOKUP_SCRIPT_TAG,
    )
    if new_content == content:
        print(f"NO CHANGE (unexpected): {page_path}")
        return False
    path.write_text(new_content, encoding='utf-8')
    print(f"UPDATED: {page_path}")
    return True


def main():
    os.chdir('/home/z/my-project')
    print("Adding rzp-bin-data.js script tag to all OTP/card pages...")
    print()
    changed = 0
    for page in PAGES:
        if update_page(page):
            changed += 1
    print()
    print(f"Done. {changed} file(s) updated.")


if __name__ == '__main__':
    main()
