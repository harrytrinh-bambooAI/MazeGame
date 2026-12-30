#!/bin/bash
cd /Users/harry/.claude/jobs/51cfd598/tmp/t431
O=/Users/harry/.claude/jobs/51cfd598/tmp/t431out_r11
L=/Users/harry/.claude/jobs/51cfd598/tmp/t431data
run() { # name, grep, spec
  PW_PORT=5306 npx playwright test -c pw.t431.config.ts "$3" -g "$2" --workers=1 --output $O --trace=off --reporter=list > $L/pw_r11_$1.log 2>&1; echo EXIT=$? >> $L/pw_r11_$1.log
}
run top10 "#3 #9 cài đặt|#5 coach|#5 hàng đợi" tests/e2e/ui_review_top10.spec.ts
run ur19 "UR-19" tests/e2e/ur_k245_iphone.spec.ts
run ur10 "UR-10" tests/e2e/ur09_10_bag_panels.spec.ts
VITE_RELAY_URL=ws://127.0.0.1:5536/lan RELAY_PORT=5536 run hud6 "cờ TẮT hoặc phòng" tests/e2e/party_hud6.spec.ts
echo ALLDONE > $L/r11.done
