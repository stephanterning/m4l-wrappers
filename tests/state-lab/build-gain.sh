#!/bin/sh
# macOS only. Uses the SDK libraries already built for tests/max-host/precision.
# Creates a disposable VST3 under build/. Does not install it or change Live.
set -eu
cd "$(dirname "$0")/../.."
sdk=${VST3_SDK:-build/max-host-eval/sdk}
lib=${VST3_LIB:-build/max-host-eval/precision-build/lib/Release}
plugin=build/state-gain/StateLabGain.vst3
mkdir -p "$plugin/Contents/MacOS"

python3 - "$plugin/Contents/Info.plist" <<'PY'
import plistlib
import sys
with open(sys.argv[1], 'wb') as f:
    plistlib.dump(dict(CFBundleExecutable="StateLabGain",
                       CFBundleIdentifier="org.m4lwrappers.test.statelabgain",
                       CFBundleVersion="1.0", CFBundlePackageType="BNDL",
                       CFBundleName="StateLabGain", CFBundleShortVersionString="1.0"), f)
PY
clang++ -std=c++17 -DRELEASE -O2 -bundle -I"$sdk" tests/state-lab/gain.cpp \
    "$sdk/public.sdk/source/vst/vstsinglecomponenteffect.cpp" \
    "$sdk/public.sdk/source/main/macmain.cpp" -L"$lib" \
    -lsdk -lsdk_common -lbase -lpluginterfaces -framework CoreFoundation -framework Foundation \
    -o "$plugin/Contents/MacOS/StateLabGain"
codesign -s - -f "$plugin"
