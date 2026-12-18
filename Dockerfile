# For a university server (or any Linux server with Docker).
# Usage: see docker-compose.yml and DEPLOY_24_7.md
FROM node:20-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
# The database must be reachable at start, so build the app and sync tables on start.
CMD ["sh", "-c", "node scripts/deploy-build.js && npx next start -p 3000"]
