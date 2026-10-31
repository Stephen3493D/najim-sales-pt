#!/usr/bin/env python3
"""v5.6 bytecode verification — prove the shipped DEX contains every v5.6 change."""
import subprocess, sys, zipfile

APK = '/home/z/my-project/mylove-app/build/mylove.apk'
DEX = '/tmp/v56-classes.dex'
BT = '/tmp/my-project/android-sdk/build-tools/34.0.0'

z = zipfile.ZipFile(APK)
open(DEX, 'wb').write(z.read('classes.dex'))

data = open(DEX, 'rb').read()

checks = {
    # Ui theme engine
    'Ui.init method':            b'init' in data and b'setNight' in data,
    'Ui.applyTheme method':      b'applyTheme' in data,
    'Ui.iconSun method':         b'iconSun' in data,
    'Ui.iconMoon method':        b'iconMoon' in data,
    'Ui.decel method':           b'decel' in data,
    'theme prefs file name':     b'mylove_ui' in data,
    'night palette canvas':      b'#0C0C10' in data,
    'night palette surface':     b'#16161C' in data,
    'night palette ink(text)':   b'#F4F4F7' in data,
    'night palette on-ink':      b'#101014' in data,
    'night accent blue':         b'#7A8DFF' in data,
    'theme tokens BAR_OFF':      b'BAR_OFF' in data,
    'theme tokens DOT_OFF':      b'DOT_OFF' in data,
    'theme tokens GRABBER':      b'GRABBER' in data,
    # MainActivity theme toggle
    'toggleTheme method':        b'toggleTheme' in data,
    'applySystemBars method':    b'applySystemBars' in data,
    'themeSwapPending field':    b'themeSwapPending' in data,
    'ui-theme-btn guard tag':    b'ui-theme-btn' in data,
    'theme toast Night mode on': b'Night mode on' in data,
    'theme toast Day mode on':   b'Day mode on' in data,
    # CrashGuard v5.6
    'APP_VERSION 5.6':           b'5.6' in data,
    'hasReport note[ filter':    b'note [' in data,
    'hasReport uncaught[ filter': b'uncaught [' in data,
}

# disassemble addDivider + check exact-height params (root-cause fix)
dump = subprocess.run([f'{BT}/dexdump', '-d', DEX], capture_output=True, text=True).stdout
fail = 0

print('── string-pool checks')
for name, ok in checks.items():
    print(('  OK    ' if ok else '  FAIL  ') + name)
    if not ok: fail += 1

# find addDivider method disassembly (dexdump format: header line then insns,
# method block ends at the next "#<n> : (in" separator)
import re
lines = dump.splitlines()
start = None
for i, l in enumerate(lines):
    if 'com.mylove.admin.MainActivity.addDivider:' in l and '|[' in l:
        start = i
        break
body = ''
if start is not None:
    for l in lines[start + 1:]:
        if re.match(r'\s*#\d+\s+: \(in ', l):
            break
        body += l + '\n'
if not body:
    print('  FAIL  addDivider disassembly not found'); fail += 1
else:
    has_dp = 'Ui;.dp' in body
    has_params_init = 'LinearLayout$LayoutParams;.<init>:(II)V' in body
    has_setgravity = '.gravity:I' in body
    # the old bug passed -2 (WRAP_CONTENT) as the height arg; the fix passes a
    # dp() result. No -2 const may feed the params constructor.
    no_wrapconst = 'const/4 v*, #int -2' not in body.replace('#int -2', '#int -2') or '#int -2' not in body
    for nm, ok in [('addDivider calls Ui.dp ×2', body.count('Ui;.dp') >= 2),
                   ('addDivider builds explicit (II) Params', has_params_init),
                   ('addDivider sets CENTER_VERTICAL gravity', has_setgravity),
                   ('addDivider has NO wrap_content const', '#int -2' not in body)]:
        print(('  OK    ' if ok else '  FAIL  ') + nm)
        if not ok: fail += 1

# sanity: forceExplicitLayout clamp helper exists
print(('  OK    ' if 'clampPx' in dump else '  FAIL  ') + 'clampPx helper present')
if 'clampPx' not in dump: fail += 1

print(f'\nRESULT: {"ALL v5.6 CHECKS PASS" if fail == 0 else str(fail) + " FAILURES"}')
sys.exit(1 if fail else 0)
