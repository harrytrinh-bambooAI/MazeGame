# Relay Internet. Ngữ cảnh build = gốc repo:  docker build -f tools/relay/Dockerfile .
FROM node:22-alpine
WORKDIR /app
COPY tools/relay/package.json tools/relay/package-lock.json ./
RUN npm ci --omit=dev
COPY tools/relay/*.mjs ./
ENV NODE_ENV=production PORT=8080 RELAY_MODE=internet
# Chạy root: volume Fly /data gắn root-sở-hữu, user `node` không ghi được (ACCOUNTS_DIR=/data/accounts). VM Fly đã cô lập.
ENV ACCOUNTS_DIR=/data/accounts
EXPOSE 8080
CMD ["node", "relay-server.mjs"]
