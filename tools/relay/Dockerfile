# Relay Internet. Ngữ cảnh build = gốc repo:  docker build -f tools/relay/Dockerfile .
FROM node:22-alpine
WORKDIR /app
COPY tools/relay/package.json tools/relay/package-lock.json ./
RUN npm ci --omit=dev
COPY tools/relay/*.mjs ./
ENV NODE_ENV=production PORT=8080 RELAY_MODE=internet
USER node
EXPOSE 8080
CMD ["node", "relay-server.mjs"]
