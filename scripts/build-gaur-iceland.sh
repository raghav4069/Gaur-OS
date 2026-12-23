#!/usr/bin/env bash
set -euo pipefail

UPSTREAM="https://github.com/ajitpal/dynamic-island-android/archive/refs/heads/main.zip"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

curl -fL "$UPSTREAM" -o "$WORK/upstream.zip"
python3 - "$WORK/upstream.zip" "$WORK/src" <<'PY'
import sys, zipfile
archive, out = sys.argv[1:]
with zipfile.ZipFile(archive) as z:
    roots = {n.split('/')[0] for n in z.namelist() if n}
    if len(roots) != 1:
        raise SystemExit("Unexpected upstream archive layout")
    root = next(iter(roots)) + "/"
    for item in z.infolist():
        if item.is_dir() or not item.filename.startswith(root):
            continue
        rel = item.filename[len(root):]
        if not rel:
            continue
        # Preserve the upstream source and assets; exclude repository-only CI/docs payload.
        if rel.startswith(".github/") or rel.startswith("docs/screenshots/"):
            continue
        dest = out + "/" + rel
        import os
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with z.open(item) as src, open(dest, "wb") as dst:
            dst.write(src.read())
PY

cd "$WORK/src"

# Keep the upstream package namespace and module contract intact. Change only app identity
# and Android compatibility declarations; do not rewrite or replace the original UI.
python3 - <<'PY'
from pathlib import Path
import re
for p in Path(".").rglob("*.gradle.kts"):
    s = p.read_text()
    s = re.sub(r"minSdk\s*=\s*31", "minSdk = 29", s)
    p.write_text(s)
for p in Path(".").rglob("*.xml"):
    s = p.read_text()
    # Android 12-only Bluetooth runtime permission is not declared on Android 10.
    s = s.replace('    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />\n', '')
    # knownSigner is an Android 12 protection-level feature; retain signature protection.
    s = re.sub(r'\s+android:knownCerts="@array/approved_module_certs"', '', s)
    s = s.replace('signature|knownSigner', 'signature')
    # User-facing identity only; keep internal package identifiers stable for module compatibility.
    s = s.replace('Dynamic Island', 'Gaur Iceland')
    s = s.replace('Set up Dynamic Island', 'Set up Gaur Iceland')
    p.write_text(s)
# Android 10 compatibility: upstream overlay code used API-30-only WindowMetrics,
# Display.cutout and WindowInsets.Type APIs without guards. On API 29 those calls
# prevent the accessibility overlay from attaching, even after permissions are granted.
p = Path("app/src/main/java/com/ajit/dynamicisland/ui/IslandOverlay.kt")
t = p.read_text()
t = t.replace(
    "        val bounds = wm.maximumWindowMetrics.bounds\n",
    """        val bounds = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            wm.maximumWindowMetrics.bounds
        } else {
            val metrics = android.util.DisplayMetrics()
            @Suppress("DEPRECATION")
            wm.defaultDisplay.getRealMetrics(metrics)
            android.graphics.Rect(0, 0, metrics.widthPixels, metrics.heightPixels)
        }
"""
)
t = t.replace(
    "            display?.cutout?.boundingRects\n",
    """            (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) display?.cutout?.boundingRects else null)
"""
)
t = t.replace(
    "            val sbVisible = insets.isVisible(WindowInsets.Type.statusBars())\n",
    """            val sbVisible = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                insets.isVisible(WindowInsets.Type.statusBars())
            } else {
                @Suppress("DEPRECATION")
                insets.systemWindowInsetTop > 0
            }
"""
)
p.write_text(t)

# Galaxy J8 SM-J810G runs a 32-bit Android userspace. Build the three
# native-engine modules for armeabi-v7a instead of arm64-v8a so Package Manager
# can install them on this device. Engine capability still needs runtime validation.
for rel in (
    "modules/ai/build.gradle.kts",
    "modules/speech/build.gradle.kts",
    "modules/voice/build.gradle.kts",
):
    p = Path(rel)
    if p.exists():
        t = p.read_text()
        t = t.replace('abiFilters += listOf("arm64-v8a")', 'abiFilters += listOf("armeabi-v7a")')
        p.write_text(t)
for p in Path("app/src/main/res").rglob("strings.xml"):
    s = p.read_text().replace(">Dynamic Island<", ">Gaur Iceland<")
    p.write_text(s)
PY

# The upstream app is the deliverable. Build all module APKs too so their original modules
# remain available; Android 10 runtime compatibility still needs device-level validation.
gradle --no-daemon :app:assembleDebug \
  :modules:automation:assembleDebug \
  :modules:calendar:assembleDebug \
  :modules:voice:assembleDebug \
  :modules:ai:assembleDebug \
  :modules:updater:assembleDebug \
  :modules:speech:assembleDebug \
  :modules:screen:assembleDebug \
  :modules:weather:assembleDebug \
  :modules:scanner:assembleDebug
mkdir -p "$GITHUB_WORKSPACE/output"
cp app/build/outputs/apk/debug/app-debug.apk "$GITHUB_WORKSPACE/output/Gaur-Iceland-debug.apk"
for m in automation calendar voice ai updater speech screen weather scanner; do
  cp "modules/$m/build/outputs/apk/debug/$m-debug.apk" "$GITHUB_WORKSPACE/output/Gaur-Iceland-module-$m-debug.apk"
done
