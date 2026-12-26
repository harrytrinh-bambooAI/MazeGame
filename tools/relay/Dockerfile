# Relay Internet. Ngữ cảnh build = gốc repo:  docker build -f tools/relay/Dockerfile .
FROM node:22-alpine
WORKDIR /app
COPY tools/relay/package.json tools/relay/package-lock.json ./
RUN npm ci --omit=dev
COPY tools/relay/*.mjs tools/relay/entrypoint.sh ./
RUN apk add --no-cache su-exec && chmod +x entrypoint.sh
ENV NODE_ENV=production PORT=8080 RELAY_MODE=internet
# entrypoint.sh chạy root một bước (mkdir + chown volume /data) rồi hạ xuống user `node` bằng su-exec.
ENV ACCOUNTS_DIR=/data/accounts
EXPOSE 8080
ENTRYPOINT ["/app/entrypoint.sh"]
