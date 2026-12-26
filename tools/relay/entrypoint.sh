#!/bin/sh
# Chạy root đúng một bước: volume Fly /data gắn root-sở-hữu nên cần chown thư mục tài khoản; sau đó hạ xuống user `node` (A-5).
set -e
mkdir -p "${ACCOUNTS_DIR:-/data/accounts}"
chown -R node:node "${ACCOUNTS_DIR:-/data/accounts}"
exec su-exec node node relay-server.mjs
