# Relay Internet. Ngữ cảnh build = gốc repo:  docker build -f tools/relay/Dockerfile .
# Từ ACC-06 relay không còn lưu tài khoản trên ổ đĩa (API tài khoản chạy trên Vercel + Upstash): không volume, không root.
FROM node:22-alpine
WORKDIR /app
COPY tools/relay/package.json tools/relay/package-lock.json ./
RUN npm ci --omit=dev
COPY tools/relay/*.mjs ./
ENV NODE_ENV=production PORT=8080 RELAY_MODE=internet
USER node
EXPOSE 8080
CMD ["node", "relay-server.mjs"]
