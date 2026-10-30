#!/usr/bin/env python3
"""Verify DEX self-integrity (adler32 + SHA-1) and all ZIP CRCs of the APK."""
import zipfile, hashlib, zlib, struct

APK = '/home/z/my-project/public/downloads/mylove.apk'
z = zipfile.ZipFile(APK)

print('=== ZIP CRC CHECK ===')
bad = 0
for i in z.infolist():
    data = z.read(i.filename)
    crc = zlib.crc32(data) & 0xffffffff
    status = 'OK' if crc == i.CRC else 'FAIL'
    if crc != i.CRC:
        bad += 1
        print(f'  FAIL {i.filename}: stored={i.CRC:08x} actual={crc:08x}')
print(f'  {len(z.infolist())} entries checked, {bad} failures')

print('\n=== DEX SELF-INTEGRITY ===')
dex = z.read('classes.dex')
# header: magic(8) checksum(4) signature(20) ...
stored_adler = struct.unpack('<I', dex[8:12])[0]
stored_sha1 = dex[12:32]
actual_adler = zlib.adler32(dex[32:]) & 0xffffffff
actual_sha1 = hashlib.sha1(dex[32:]).digest()
print(f'  adler32 stored={stored_adler:08x} actual={actual_adler:08x} -> {"OK" if stored_adler == actual_adler else "FAIL"}')
print(f'  sha1    stored={stored_sha1.hex()} actual={actual_sha1.hex()} -> {"OK" if stored_sha1 == actual_sha1 else "FAIL"}')

# map_list check: map_off points inside file
map_off = struct.unpack('<I', dex[52:56])[0]
file_size = struct.unpack('<I', dex[32:36])[0]
print(f'  header file_size={file_size} actual={len(dex)} -> {"OK" if file_size == len(dex) else "FAIL"}')
print(f'  map_off={map_off} < file_size -> {"OK" if map_off < len(dex) else "FAIL"}')

print('\n=== ANIM XML CONTENT (binary) ===')
for name in ('res/anim/sheet_in.xml', 'res/anim/sheet_out.xml'):
    data = z.read(name)
    print(f'  {name}: {len(data)} bytes, magic={data[:4].hex()}')
    print(f'    head hex: {data[:64].hex()}')
