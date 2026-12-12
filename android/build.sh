#!/usr/bin/env bash
set -eu
tools="${ANDROID_HOME:?}/build-tools/35.0.0"
jar="$ANDROID_HOME/platforms/android-35/android.jar"
mkdir -p build/classes build/dex
javac -source 8 -target 8 -bootclasspath "$jar" -d build/classes android/Game.java
"$tools/d8" --min-api 26 --lib "$jar" --output build/dex build/classes/games/perobah/yard/*.class
"$tools/aapt2" compile --dir android/res -o build/res.zip
"$tools/aapt2" link -I "$jar" --manifest android/AndroidManifest.xml -A assets -o build/base.apk build/res.zip
zip -q -j build/base.apk build/dex/classes.dex
"$tools/zipalign" -f 4 build/base.apk build/aligned.apk
"$tools/apksigner" sign --ks "${KEYSTORE:?}" --v4-signing-enabled false --out Perobah.apk build/aligned.apk
"$tools/apksigner" verify --verbose Perobah.apk
