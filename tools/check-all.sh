#!/bin/sh
# Every check, the levels side by side, one for each core but two. sh tools/check-all.sh [tries]
cd "$(dirname "$0")/.."; out=$(mktemp -d); n=$(( $(getconf _NPROCESSORS_ONLN) - 2 )); [ "$n" -lt 1 ] && n=1
node tools/check-objects.mjs > "$out/0" || echo "PROBLEM objects" >> "$out/0"
node tools/check-outlines.mjs >> "$out/0" || echo "PROBLEM outlines" >> "$out/0"
node tools/check-turned.mjs >> "$out/0" || echo "PROBLEM turned" >> "$out/0"
for l in 10 9 8 7 6 5 4 3 2 1; do for t in critters tea fruit circus moon; do echo "$t $l"; done; done | xargs -P "$n" -L 1 sh -c 'node tools/check-levels.mjs "$1" "$2" "$3" > "$0/$2-$(printf %02d "$3")" 2>&1 || echo "PROBLEM $2 $3" >> "$0/$2-$(printf %02d "$3")"' "$out" "${1:-3}"
cat "$out"/* | grep -v "every level can be built\|hardest to place"; [ "$(ls "$out" | wc -l)" -eq 51 ] && ! grep -q "PROBLEM\|need another look" "$out"/* && echo "ALL GOOD"
