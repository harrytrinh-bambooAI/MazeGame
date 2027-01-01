#!/bin/bash
# chạy UR-01 (spec bản HEAD) ở commit hiện tại của h399b; exit 0 = xanh
T=/Users/harry/.claude/jobs/51cfd598/tmp
cd $T/h399b; git checkout -f -- . 2>/dev/null
cp $T/h399ev/ui_high_hotfix.head.spec.ts tests/e2e/zz_ur01.spec.ts
sed -i.bak "s#'./helpers'#'./helpers'#" tests/e2e/zz_ur01.spec.ts
PW_PORT=5291 node node_modules/@playwright/test/cli.js test --project=chromium --workers=1 --trace=off --output=$T/h399pw-ur01 tests/e2e/zz_ur01.spec.ts -g "UR-01.*· 932" > $T/h399ev/ur01_run_$(git rev-parse --short HEAD).log 2>&1
rc=$?
grep -E "passed|failed|did not run|Error:" $T/h399ev/ur01_run_$(git rev-parse --short HEAD).log | head -3
git checkout -f -- . 2>/dev/null; exit $rc
