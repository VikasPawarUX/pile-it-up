#!/bin/sh
# Can every chalk line be reached? sh tools/check-lines.sh [sets of picks for each level]. About a minute for 4
cd "$(dirname "$0")/.."; n=$(( $(getconf _NPROCESSORS_ONLN) - 1 )); [ "$n" -lt 1 ] && n=1; p=0
while [ "$p" -lt "${1:-4}" ]; do for l in 10 9 8 7 6 5 4 3 2 1; do for t in critters tea fruit circus moon; do echo "$t $l $p"; done; done; p=$((p + 1)); done | xargs -P "$n" -L 1 node tools/check-lines.mjs | sort | awk '{ c[$1]++ } $1 != "ok" { print } END { print c["ok"] + 0 " of " NR " can be reached" }'
