#!/bin/bash
# setup.sh 地區：建一份開發用的遊戲在 /tmp/real/<地區>；已經有就只同步自己的檔案
set -e; R="$(cd "$(dirname "$0")/../.." && pwd)"; n=$1; D=/tmp/real/$n; [ -f "$R/js/real$n.js" ] || echo "'use strict';" > "$R/js/real$n.js"
if [ ! -d "$D/js" ]; then mkdir -p "$D"; (cd "$R" && tar --exclude=.git -cf - .) | (cd "$D" && tar -xf -); cp "$R/dev.html" "$D/index.html"
grep -q "js/real$n.js" "$D/index.html" || node -e "const f=require('fs'),p='$D/index.html';let s=f.readFileSync(p,'utf8');const a=[...s.matchAll(/<script src=\"js\/real[a-z]+\.js(\?v=\d+)\"><\/script>/g)].pop();s=s.replace(a[0],a[0]+'\n<script src=\"js/real$n.js'+a[1]+'\"></script>');f.writeFileSync(p,s)"; fi
cp "$R/js/real$n.js" "$D/js/"; cp "$R/js/real$n.js" "$D/js/"; echo "$D"
