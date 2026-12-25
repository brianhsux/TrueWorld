#!/bin/bash
# test.sh 地區：檢查那個地區的世界
cd "$(dirname "$0")"; D=$(bash setup.sh $1 | tail -1); cd "$D"; node test/run.mjs --only=real$1 </dev/null 2>&1 | cut -c1-900
