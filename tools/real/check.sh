#!/bin/bash
# check.sh 地區：語法和跨檔重複宣告
cd "$(dirname "$0")"; D=$(bash setup.sh $1 | tail -1); cd "$D"; A=/tmp/real/$1.all.js; : > $A
for f in $(grep -o 'src="js/[a-z0-9]*\.js' index.html | sed 's/src="//'); do sed "s/^'use strict';//" $f >> $A; echo >> $A; done; node --check $A 2>&1 | head -12
grep -ohE '^(async )?function [A-Za-z_$][A-Za-z0-9_$]*' js/*.js | sort | uniq -d | sed 's/^/重複：/'; echo CHECK-DONE
