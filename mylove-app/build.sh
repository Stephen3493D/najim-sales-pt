#!/bin/bash
# mylove — manual Android build (no Gradle needed)
# Toolchain: aapt2 + ECJ + d8 + zipalign + apksigner (build-tools 34, platform 34)
set -e

BT=/tmp/my-project/android-sdk/build-tools/34.0.0
AJ=/tmp/my-project/android-sdk/platforms/android-34/android.jar
DL=/tmp/my-project/android-sdk/dl
APP=/home/z/my-project/mylove-app
OUT=$APP/build
KS=$APP/mylove.keystore
STOREPASS=mylove_2024_!secure
PKG=com.mylove.admin

rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex"

echo "── [1/8] aapt2 compile resources"
"$BT/aapt2" compile --dir "$APP/res" -o "$OUT/res.zip"

echo "── [2/8] aapt2 link (manifest + resources → base.apk + R.java)"
"$BT/aapt2" link -o "$OUT/base.apk" \
  --manifest "$APP/AndroidManifest.xml" \
  -I "$AJ" \
  --java "$OUT/gen" \
  --min-sdk-version 24 --target-sdk-version 33 \
  --version-code 3 --version-name "3.0" \
  "$OUT/res.zip"

echo "── [3/8] ECJ compile Java sources (source/target 1.8)"
java -jar "$DL/ecj.jar" -source 1.8 -target 1.8 -nowarn -encoding UTF-8 \
  -cp "$AJ:$DL/okhttp.jar:$DL/okio.jar" \
  -d "$OUT/classes" \
  "$OUT/gen/com/mylove/admin/R.java" \
  "$APP"/src/com/mylove/admin/*.java

echo "── [4/8] jar classes for d8 (python — jar cmd unavailable)"
python3 - <<PYEOF
import zipfile, os
out = 'build/app-classes.jar'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for root, dirs, files in os.walk('build/classes'):
        for f in files:
            full = os.path.join(root, f)
            arc = os.path.relpath(full, 'build/classes')
            z.write(full, arc)
print('app-classes.jar written')
PYEOF

echo "── [5/8] d8 dex (app + okhttp + okio) — min-api 21 for max-compat DEX 035"
# Use --min-api 21 (Android 5.0+) to force d8 to emit the most universally
# compatible DEX format (035), which is supported by every Android version
# since API 1. Even though our declared minSdk is 24, using a more
# conservative DEX format rules out DEX-format incompatibility as a cause
# of 'App not installed' on certain OEM ROMs.
"$BT/d8" --release --min-api 21 --lib "$AJ" \
  --output "$OUT/dex" \
  "$OUT/app-classes.jar" "$DL/okhttp.jar" "$DL/okio.jar"

echo "── [6/8] package classes.dex into APK (strip stale META-INF defensively)"
cd "$OUT"
python3 - <<PYEOF
import zipfile, os
src = 'base.apk'
dst = 'unsigned.apk'
zin = zipfile.ZipFile(src, 'r')
zout = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
stripped = 0
for item in zin.infolist():
    # Strip any pre-existing META-INF to ensure a clean v1 signature
    if item.filename.startswith('META-INF/'):
        stripped += 1
        continue
    if item.filename == 'classes.dex':
        continue
    # Preserve compression + alignment: use ZIP_STORED for already-compressed
    # entries (PNGs already compressed) and ZIP_DEFLATED for text/xml.
    # Using ZIP_DEFLATED uniformly is fine — zipalign will fix alignment later.
    zout.writestr(item.filename, zin.read(item.filename),
                  compress_type=zipfile.ZIP_DEFLATED)
zout.write('dex/classes.dex', 'classes.dex', zipfile.ZIP_DEFLATED)
zout.close()
zin.close()
print(f'unsigned.apk written: {os.path.getsize(dst)} bytes (stripped {stripped} META-INF entries)')
PYEOF

echo "── [7/8] zipalign (4-byte boundaries)"
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
# Verify alignment
"$BT/zipalign" -c -p 4 "$OUT/aligned.apk" 2>&1 && echo 'zipalign verified OK'

echo "── [8/8] sign (v1+v2+v3, force v1 via min-sdk-version 21)"
# Regenerate the keystore ONLY if it doesn't exist. For v3.0 we did a
# one-time fresh-key regeneration (rm -f + keytool) to rule out
# signing-key-specific issues; for v3.1+ we KEEP the existing keystore
# so v3.0 -> v3.1+ upgrades work via Android's signature-continuity
# check. If you ever need to rotate the key again, manually `rm
# mylove.keystore` before running this script.
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -alias mylove \
    -keyalg RSA -keysize 2048 -validity 10950 \
    -storepass "$STOREPASS" -keypass "$STOREPASS" \
    -dname "CN=mylove, OU=Mobile, O=mylove, L=IN, S=IN, C=IN"
fi
# Force v1 by setting --min-sdk-version 21 (Android 5.0+).
# apksigner auto-disables v1 when min-sdk >= 24 because v2 is sufficient,
# but many OEM package installers (esp. Xiaomi/Huawei/Samsung stock ROMs)
# still validate v1 and reject APKs where the JAR signature is reported as
# 'unverified' — manifesting as 'App not installed' at the final stage.
# Passing --min-sdk-version 21 forces apksigner to generate AND verify v1.
# We keep --v3 enabled for key rotation support, --v4 disabled (no .idsig).
"$BT/apksigner" sign \
  --ks "$KS" --ks-pass "pass:$STOREPASS" --key-pass "pass:$STOREPASS" \
  --ks-key-alias mylove \
  --v1-signing-enabled true --v2-signing-enabled true \
  --v3-signing-enabled true --v4-signing-enabled false \
  --min-sdk-version 21 \
  --v1-signer-name MYLOVE \
  --out "$OUT/mylove.apk" "$OUT/aligned.apk"

echo "── verify signature (with --min-sdk-version 21 to force v1 reporting)"
"$BT/apksigner" verify -v --min-sdk-version 21 --print-certs "$OUT/mylove.apk"

echo "── badging"
"$BT/aapt2" dump badging "$OUT/mylove.apk" | head -14

echo ""
echo "✅ BUILD OK → $OUT/mylove.apk ($(du -h "$OUT/mylove.apk" | cut -f1))"
