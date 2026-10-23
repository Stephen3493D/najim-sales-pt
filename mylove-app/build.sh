#!/bin/bash
# mylove — manual Android build (no Gradle needed)
# Toolchain: aapt2 + ECJ + d8 + zipalign + apksigner (build-tools 34, platform 34)
set -e

BT=/home/z/my-project/android-tools/build-tools/34.0.0
AJ=/home/z/my-project/android-tools/android.jar
DL=/home/z/my-project/android-tools/dl
APP=/home/z/my-project/mylove-app
OUT=$APP/build
KS=$APP/mylove.keystore
STOREPASS=mylove_2024_!secure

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
  --version-code 1 --version-name "1.0" \
  "$OUT/res.zip"

echo "── [3/8] ECJ compile Java sources (source/target 1.8)"
java -jar "$DL/ecj.jar" -source 1.8 -target 1.8 -nowarn -encoding UTF-8 \
  -cp "$AJ:$DL/okhttp.jar:$DL/okio.jar" \
  -d "$OUT/classes" \
  "$OUT/gen/com/mylove/app/R.java" \
  "$APP"/src/com/mylove/app/*.java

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

echo "── [5/8] d8 dex (app + okhttp + okio)"
"$BT/d8" --release --min-api 24 --lib "$AJ" \
  --output "$OUT/dex" \
  "$OUT/app-classes.jar" "$DL/okhttp.jar" "$DL/okio.jar"

echo "── [6/8] package classes.dex into APK"
cd "$OUT"
python3 - <<PYEOF
import zipfile, shutil, os
src = 'base.apk'
dst = 'unsigned.apk'
zin = zipfile.ZipFile(src, 'r')
zout = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
for item in zin.infolist():
    data = zin.read(item.filename)
    if item.filename == 'classes.dex':
        continue
    zout.writestr(item.filename, data)
zout.write('dex/classes.dex', 'classes.dex', zipfile.ZIP_DEFLATED)
zout.close()
zin.close()
print('unsigned.apk written:', os.path.getsize(dst), 'bytes')
PYEOF

echo "── [7/8] zipalign"
"$BT/zipalign" -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

echo "── [8/8] sign (v1+v2)"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -alias mylove \
    -keyalg RSA -keysize 2048 -validity 10950 \
    -storepass "$STOREPASS" -keypass "$STOREPASS" \
    -dname "CN=mylove, OU=Mobile, O=mylove, L=IN, S=IN, C=IN"
fi
"$BT/apksigner" sign \
  --ks "$KS" --ks-pass "pass:$STOREPASS" --key-pass "pass:$STOREPASS" \
  --ks-key-alias mylove \
  --v1-signing-enabled true --v2-signing-enabled true \
  --out "$OUT/mylove.apk" "$OUT/aligned.apk"

echo "── verify signature"
"$BT/apksigner" verify --print-certs "$OUT/mylove.apk" | head -6

echo "── badging"
"$BT/aapt2" dump badging "$OUT/mylove.apk" | head -14

echo ""
echo "✅ BUILD OK → $OUT/mylove.apk ($(du -h "$OUT/mylove.apk" | cut -f1))"
