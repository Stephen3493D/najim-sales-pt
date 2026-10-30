#!/usr/bin/env python3
"""Deep-inspect the deployed mylove v5.0 APK for instant-crash causes."""
import zipfile, struct, sys, re

APK = '/home/z/my-project/public/downloads/mylove.apk'
z = zipfile.ZipFile(APK)
names = z.namelist()

print('=== ZIP ENTRIES ===')
for i in z.infolist():
    print(f'  {i.filename:40s} {i.file_size:>9d} bytes  method={i.compress_type}')

print('\n=== KEY CHECKS ===')
dexcount = [n for n in names if re.match(r'classes\d*\.dex$', n)]
print(f'  dex files in APK: {dexcount}')
if 'classes.dex' not in names:
    print('  FATAL: no classes.dex'); sys.exit(1)

dex = z.read('classes.dex')
print(f'  classes.dex: {len(dex)} bytes, magic={dex[:8]!r}')

# ---- parse DEX header ----
checksum, sig = struct.unpack('<I20s', dex[8:32])
file_size, header_size, endian, link_size, link_off = struct.unpack('<IIIII', dex[32:52])
map_off, string_ids_size, string_ids_off = struct.unpack('<III', dex[52:64])
type_ids_size, type_ids_off, proto_ids_size, proto_ids_off = struct.unpack('<IIII', dex[64:80])
field_ids_size, field_ids_off, method_ids_size, method_ids_off = struct.unpack('<IIII', dex[80:96])
class_defs_size, class_defs_off = struct.unpack('<II', dex[96:104])
print(f'  string_ids={string_ids_size} type_ids={type_ids_size} method_ids={method_ids_size} class_defs={class_defs_size}')

# ---- read all strings ----
strings = []
for i in range(string_ids_size):
    off = struct.unpack('<I', dex[string_ids_off + 4*i: string_ids_off + 4*i + 4])[0]
    # uleb128 length
    p = off; result = 0; shift = 0
    while True:
        b = dex[p]; p += 1
        result |= (b & 0x7f) << shift; shift += 7
        if not (b & 0x80): break
    length = result
    s = dex[p:p+length]
    try:
        strings.append(s.decode('utf-8', 'replace').rstrip('\x00'))
    except Exception:
        strings.append(repr(s))

# ---- read type ids -> descriptor strings ----
types = []
for i in range(type_ids_size):
    idx = struct.unpack('<I', dex[type_ids_off + 4*i: type_ids_off + 4*i + 4])[0]
    types.append(strings[idx])

# ---- read class defs ----
classes = []
for i in range(class_defs_size):
    off = class_defs_off + 32*i
    class_idx, access_flags, superclass_idx, interfaces_off, sourcefile_idx, ann_off, class_data_off, static_values_off = struct.unpack('<IIIIIIII', dex[off:off+32])
    classes.append(types[class_idx])

app_classes = sorted(c for c in classes if c.startswith('Lcom/mylove'))
print(f'\n=== APP CLASSES IN DEX ({len(app_classes)}) ===')
for c in app_classes:
    print(f'  {c}')

print('\n=== EXPECTED FROM SOURCE TREE ===')
import os
srcdir = '/home/z/my-project/mylove-app/src/com/mylove/admin'
expected = []
for f in sorted(os.listdir(srcdir)):
    if f.endswith('.java'):
        # top-level classes (incl. inner classes get $ markers in dex)
        expected.append(f[:-5])
print('  ' + ', '.join(expected))

missing = []
for e in expected:
    if not any(e in c for c in app_classes):
        missing.append(e)
print(f'\n  MISSING TOP-LEVEL SOURCE CLASSES IN DEX: {missing or "none"}')

# ---- method references to classes not defined anywhere (NoClassDefFound risks) ----
# gather all descriptors referenced in method_ids
method_refs = set()
for i in range(method_ids_size):
    off = method_ids_off + 8*i
    class_idx, proto_idx, name_idx = struct.unpack('<HHI', dex[off:off+8])
    method_refs.add(types[class_idx])
undef_app_refs = sorted(r for r in method_refs if r.startswith('Lcom/mylove') and r not in classes)
print(f'\n  APP CLASS REFS NOT DEFINED IN DEX: {undef_app_refs or "none"}')

# ---- check okhttp/okio presence ----
ext = sorted({c.split('/')[1] for c in classes if c.startswith('Lokhttp3/') or c.startswith('Lokio/')})
print(f'\n  external packages present: {ext}')

# ---- resources.arsc sanity ----
arsc = z.read('resources.arsc')
print(f'\n=== RESOURCES ===')
print(f'  resources.arsc: {len(arsc)} bytes')
# find style names / color names in arsc string pool
for probe in [b'SplashTheme', b'AppTheme', b'SheetAnim', b'sheet_in', b'sheet_out', b'bg', b'ink_soft', b'app_name']:
    print(f'  {probe.decode():12s} in arsc: {probe in arsc}')
