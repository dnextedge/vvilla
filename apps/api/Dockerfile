FROM node:20-alpine
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN pnpm install --filter @vvilla/api... --frozen-lockfile=false
COPY . .
RUN pnpm --filter @vvilla/api prisma:generate && pnpm --filter @vvilla/api build
EXPOSE 4000
CMD ["pnpm", "--filter", "@vvilla/api", "start"]
