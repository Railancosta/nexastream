#!/bin/bash
# NexaStream 2.2.0 (versionCode 1793798624, targetSdk 36) — Google Play AAB, manual build.
# Does NOT upload/publish anything. Signing uses the existing upload keystore
# ../nexastream.keystore (alias nexastream); password via $KS_PASS env var
# (same password as the v2.0 build in ../build_apk.sh — never commit it here).
# Requires: JDK 17, Android platform android-36 + build-tools 36.x, bundletool jar.
set -e
cd "$(dirname "$0")"
JAVA_HOME="${JAVA_HOME:-$(echo ~/opt/jdk-17*/ | head -1)}"
SDK36="${SDK36:-/tmp/sdk36/sdk}"
BT="${BT:-$SDK36/build-tools/android-16}"
AJ="$SDK36/platforms/android-36/android.jar"
BUNDLETOOL="${BUNDLETOOL:-/tmp/sdk36/bundletool.jar}"
: "${KS_PASS:?set KS_PASS to the keystore password}"
export JAVA_HOME PATH="$JAVA_HOME/bin:$BT:$PATH"
BUILD=build
rm -rf "$BUILD" && mkdir -p "$BUILD/gen" "$BUILD/obj" "$BUILD/dex" "$BUILD/module/manifest" "$BUILD/module/dex"
echo "== aapt2 compile =="
"$BT/aapt2" compile --dir app/src/main/res -o "$BUILD/compiled.zip"
echo "== aapt2 link (proto format for bundle) =="
"$BT/aapt2" link --proto-format -o "$BUILD/base-proto.apk" -I "$AJ" \
  --manifest app/src/main/AndroidManifest.xml \
  --java "$BUILD/gen" \
  --auto-add-overlay \
  --min-sdk-version 24 --target-sdk-version 36 \
  --version-code 1793798624 --version-name 2.2.0 \
  "$BUILD/compiled.zip"
echo "== javac =="
find app/src/main/java "$BUILD/gen" -name "*.java" > "$BUILD/sources.txt"
javac -encoding UTF-8 -source 8 -target 8 -cp "$AJ" -d "$BUILD/obj" @"$BUILD/sources.txt"
echo "== d8 dex =="
"$BT/d8" --lib "$AJ" --min-api 24 --output "$BUILD/dex" $(find "$BUILD/obj" -name "*.class")
echo "== assemble base module =="
cd "$BUILD/module"
unzip -q -o ../base-proto.apk AndroidManifest.xml resources.pb 'res/*'
mv AndroidManifest.xml manifest/AndroidManifest.xml
cp ../dex/classes.dex dex/classes.dex
zip -q -r ../base.zip manifest dex res resources.pb
cd ../..
echo "== bundletool build-bundle =="
java -jar "$BUNDLETOOL" build-bundle --modules="$BUILD/base.zip" \
  --output="$BUILD/nexastream-website-2.2.0-unsigned.aab" --overwrite
echo "== sign AAB with existing upload key (jarsigner) =="
cp "$BUILD/nexastream-website-2.2.0-unsigned.aab" nexastream-website-2.2.0-1793798624.aab
jarsigner -keystore ../nexastream.keystore -storepass "$KS_PASS" -keypass "$KS_PASS" \
  -sigalg SHA256withRSA -digestalg SHA-256 nexastream-website-2.2.0-1793798624.aab nexastream
echo "== verify =="
java -jar "$BUNDLETOOL" validate --bundle=nexastream-website-2.2.0-1793798624.aab
jarsigner -verify nexastream-website-2.2.0-1793798624.aab
sha256sum nexastream-website-2.2.0-1793798624.aab
ls -lh nexastream-website-2.2.0-1793798624.aab
echo "AAB built (NOT uploaded): play-rork/nexastream-website-2.2.0-1793798624.aab"
