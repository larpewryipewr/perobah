#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
dest=build/ios/Payload/Perobah.app
mkdir -p "$dest"
cp assets/index.html "$dest/index.html"
cp android/res/drawable-nodpi/icon.png "$dest/Icon.png"
python3 ios/info.py "$dest"
if [ "$(uname)" = Darwin ];then
 xcrun --sdk iphoneos clang -arch arm64 -isysroot "$(xcrun --sdk iphoneos --show-sdk-path)" -miphoneos-version-min=16.0 -fobjc-arc -fblocks -O2 ios/main.m -framework UIKit -framework Foundation -framework WebKit -Wl,-no_adhoc_codesign -o "$dest/Perobah"
else
 python3 ios/cross.py "$dest"
fi
cd build/ios
zip -qr Perobah-1.3-iOS-unsigned.ipa Payload
