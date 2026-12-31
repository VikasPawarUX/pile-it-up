#!/bin/sh
cd "$(dirname "$0")/.."; d=$(mktemp -d); for t in critters tea fruit circus moon; do node tools/check-levels.mjs plans $t "${1:-1}" > "$d/$t" & done; wait
node -e 'const fs=require("fs"),d=process.argv[1];fs.writeFileSync("tools/plans.json",JSON.stringify(["critters","tea","fruit","circus","moon"].flatMap(t=>JSON.parse(fs.readFileSync(d+"/"+t)))))' "$d"
