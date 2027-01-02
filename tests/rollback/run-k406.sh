#!/bin/sh
# K-406: chạy 7 pha, đan hai cây mã. Dùng: sh tests/rollback/run-k406.sh <thư mục tạm> (chạy từ gốc mã 1.0.3)
set -e
T=${1:?thư mục tạm}
NEW=$(pwd)
OLD="$T/cay-lui"
rm -rf "$OLD" "$T/kho" && mkdir -p "$OLD" "$T/kho"
git archive origin/rollback/1.0.0-safe src tools api package.json tsconfig.json vite.config.ts | tar -x -C "$OLD"
ln -s "$NEW/node_modules" "$OLD/node_modules"
mkdir -p "$OLD/tests/unit" && cp tests/unit/rollbackAccounts406.test.ts "$OLD/tests/unit/"
git show origin/rollback/1.0.0-safe:src/services/local/fixtures/save-v103-rollback.json > "$T/kho/fixture.json"
for p in p1:NEW p2:OLD p3:NEW p4:OLD p5:OLD p6:NEW p7:OLD; do
  ph=${p%:*}
  eval "dir=\$${p#*:}"
  echo "== $ph (${p#*:})"
  (cd "$dir" && K406_DIR="$T/kho" K406_PHASE=$ph npx vitest run tests/unit/rollbackAccounts406.test.ts --pool=forks --maxWorkers=1 2>&1 | grep -E "✓|×|Tests |Error|xpected|eceived" ) || true
done
rm -rf "$OLD"
