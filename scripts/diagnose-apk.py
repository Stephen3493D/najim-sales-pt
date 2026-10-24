#!/usr/bin/env python3
"""Diagnose APK structural properties that can block installation on Android."""
import zipfile, struct, sys, os

def describe(path):
    print(f'=== {path} ===')
    if not os.path.exists(path):
        print('  (missing)')
        print()
        return
    z = zipfile.ZipFile(path)
    arsc = None
    for i in z.infolist():
        m = {0: 'STORED', 8: 'DEFLAT'}.get(i.compress_type, f'type{i.compress_type}')
        tag = ''
        if i.filename == 'resources.arsc':
            arsc = i
            tag = '   <<< resources.arsc'
        print(f'  {i.filename:52s} {m}  {i.compress_size:>7d}/{i.file_size:<7d}{tag}')
    if arsc is not None:
        with open(path, 'rb') as f:
            f.seek(arsc.header_offset)
            assert f.read(4) == b'PK\x03\x04'
            f.seek(arsc.header_offset + 26)
            fn, ex = struct.unpack('<HH', f.read(4))
        off = arsc.header_offset + 30 + fn + ex
        print(f'  >> resources.arsc compress_type={arsc.compress_type} '
              f'(0=STORED, 8=DEFLATED)  data_offset={off}  aligned4={off % 4 == 0}')
        if arsc.compress_type == 8:
            print('  >> *** BUG CONFIRMED: resources.arsc is COMPRESSED ***')
            print('  >> Android 11+ REFUSES to install targetSdk>=30 APKs with')
            print('  >> a compressed resource table (INSTALL_FAILED_INVALID_APK),')
            print('  >> which shows to the user as the generic "App not installed".')
    print()

for p in sys.argv[1:]:
    describe(p)
