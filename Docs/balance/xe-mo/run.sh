#!/bin/sh
# Chạy lại (từ gốc repo, mã wip/103-next): sh Docs/balance/xe-mo/run.sh
# Biến: KA_N, KA_LV, KA_SEEDS, KA_AMBUSH (số ga đầu có quái phục), KA_OUT (jsonl, chạy tiếp được), KA_BUDGET_MS.
set -e
cd "$(dirname "$0")/../../.."
export KA_OUT="${KA_OUT:-$PWD/Docs/balance/xe-mo/runs.jsonl}"
cp Docs/balance/xe-mo/ambush.measure.ts src/sim/quests/zz_ka282.test.ts
trap 'rm -f src/sim/quests/zz_ka282.test.ts' EXIT INT TERM
nice -n 15 ./node_modules/.bin/vitest run src/sim/quests/zz_ka282.test.ts --maxWorkers=1 --testTimeout=600000 --silent=false --disableConsoleIntercept
