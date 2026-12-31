#!/bin/sh
# Makes poki/pile-it-up-v<version>.zip: only what the game needs, without anything for tests. Upload it at https://inspector.poki.dev/
# The version is VERSION in src/text.js, the one players see in the settings. Zips of other versions are kept.
set -e
cd "$(dirname "$0")/.."; v=$(sed -n "s/^export const VERSION = '\([0-9.]*\)'.*/\1/p" src/text.js); [ -n "$v" ] || { echo "no VERSION in src/text.js" >&2; exit 1; }
sh tools/check-all.sh > /dev/null || { echo "a check failed: run sh tools/check-all.sh" >&2; exit 1; }
rm -rf poki/game; mkdir -p poki/game; cp -R index.html icon.png fonts src lib poki/game/
sed -i.bak -e '/^\/\/ for tests:/,$d' -e "s/^const LOCAL = .*SLOT = .*/const TEST = false, SLOT = 'balancestuff.v2';/" poki/game/src/main.js && rm poki/game/src/main.js.bak
if grep -rnE "__balance|location\.hostname|commercialBreak\(|rewardedBreak\(" poki/game/src; then echo "something for tests, or an ad, is still in the build" >&2; exit 1; fi
if grep -rnoE "https?://[^\"' )]*" poki/game/index.html poki/game/src | grep -vE "game-cdn.poki.com|developers.poki.com|www.w3.org"; then echo "the build asks for something from outside" >&2; exit 1; fi
for f in src/*.js src/art/*.js; do grep -q "modulepreload\" href=\"$f\"" index.html || { echo "$f is missing from the modulepreload list in index.html" >&2; exit 1; }; done
for f in poki/game/src/*.js poki/game/src/art/*.js; do node --check "$f"; done
cd poki/game && rm -f "../pile-it-up-v$v.zip" && zip -qr "../pile-it-up-v$v.zip" . -x '.*' '*/.*' && ls -lh "../pile-it-up-v$v.zip"
