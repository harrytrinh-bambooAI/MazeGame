#!/bin/bash
# run.sh <tag> <spec> ; env CLS DRIVER UPTO PIN
T=/Users/harry/.claude/jobs/51cfd598/tmp; O=$T/ti121-tmp/out
cd /Users/harry/IdeaProjects/MazeGame/.claude/worktrees/docs-us-ac-tc/.claude/tmp-wt/ti121
TAG=$1 PW_PORT=5389 VITE_ACCOUNT_BASE=http://127.0.0.1:1 PLAYWRIGHT_BROWSERS_PATH=$T/h427browsers npx playwright test tests/e2e/$2 --project=chromium --workers=1 --trace=off --output=$O/res-$1 > $O/$1.out 2>&1
