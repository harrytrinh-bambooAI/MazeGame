#!/bin/sh
# run.sh <worktree đo (có node_modules, tại origin/wk/102-int hoặc mới hơn)> <tệp ra .jsonl> ; núm K_* qua môi trường. Mỗi lượt trần 30 phút.
set -e
cp "$(dirname "$0")/k260.test.ts" "$1/src/sim/zzk260.test.ts"
cd "$1"
K260=1 K_OUT="$2" perl -e 'alarm 1750; exec @ARGV' npx vitest run src/sim/zzk260.test.ts --pool=forks --maxWorkers=1 --testTimeout=1700000 --silent=false --disableConsoleIntercept
