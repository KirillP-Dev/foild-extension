#!/bin/sh
# Makes the zip of the extension, in build/, with the foils, masks and rules in foild-core: build.sh path/to/foild-core
set -eu
core=$(cd "${1:-../foild-core}" && pwd)

# pack out.zip file...
pack() {
  # Git for Windows has no zip, but the tar that comes with Windows can make one.
  if command -v zip >/dev/null; then zip -qr "$@"; else "$SYSTEMROOT/System32/tar.exe" -a -cf "$@"; fi
}

cd "$(dirname "$0")"
"$core/gradlew" -q -p "$core" -Pweb compileProductionExecutableKotlinJs
version=$(sed -n 's/.*"version": "\([^"]*\)".*/\1/p' manifest.json)
rm -rf build
out=build/foild-chrome
mkdir -p "$out"
cp -r manifest.json about.html src LICENSE.md NOTICE "$out"
cp "$core/build/compileSync/js/main/productionExecutable/kotlin/foild.js" "$core"/web/*.js "$out/src/"
cp -r "$core/assets" "$out/assets"
cp icon*.png "$out/assets/"
(cd "$out" && pack "../foild-chrome-$version.zip" *)
ls build/*.zip
