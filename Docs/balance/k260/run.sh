#!/bin/sh
# run.sh <worktree đo, có node_modules> <tệp ra .jsonl, đường dẫn tuyệt đối> ; núm K_* qua môi trường (xem đầu k260.test.ts).
# Mỗi lượt tự dừng sau K_BUDGET giây (mặc định 1200) và in «K260 con=N»; chạy lại đúng lệnh là chạy tiếp. Trần cứng 30 phút.
set -e
case "$2" in /*) ;; *) echo "tệp ra phải là đường dẫn tuyệt đối" >&2; exit 2 ;; esac
cp "$(dirname "$0")/k260.test.ts" "$1/src/sim/zzk260.test.ts"
cd "$1"
trap 'rm -f src/sim/zzk260.test.ts' EXIT
# Dấu mã đang đo: cây src + phần sửa chưa commit (nếu có).
diff=$(git diff HEAD -- src 2>/dev/null || true)
K_REV=$(git rev-parse --short HEAD:src 2>/dev/null || echo khong-git)${diff:+-$(printf %s "$diff" | shasum | cut -c1-8)}
export K_REV
K260=1 K_OUT="$2" perl -e 'alarm 1750; exec @ARGV' nice -n 15 npx vitest run src/sim/zzk260.test.ts --pool=forks --maxWorkers=1 --testTimeout=1750000 --silent=false --disableConsoleIntercept
