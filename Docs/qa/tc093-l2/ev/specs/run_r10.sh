#!/bin/bash
cd /Users/harry/.claude/jobs/51cfd598/tmp/t431
O=/Users/harry/.claude/jobs/51cfd598/tmp/t431out_r10
L=/Users/harry/.claude/jobs/51cfd598/tmp/t431data
for s in journey_start talent_gauge quest_chain core mobile_shell; do
  uptime > $L/pw_r10_$s.load
  PW_PORT=5306 npx playwright test -c pw.t431.config.ts tests/e2e/$s.spec.ts --workers=1 --output $O --trace=off --reporter=list > $L/pw_r10_$s.log 2>&1; echo EXIT=$? >> $L/pw_r10_$s.log
  uptime >> $L/pw_r10_$s.load
done
echo ALLDONE > $L/r10.done
