FROM node:20-alpine
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN pnpm install --filter @vvilla/web... --frozen-lockfile=false
COPY . .
RUN pnpm --filter @vvilla/web build
EXPOSE 3000
CMD ["pnpm", "--filter", "@vvilla/web", "start"]
