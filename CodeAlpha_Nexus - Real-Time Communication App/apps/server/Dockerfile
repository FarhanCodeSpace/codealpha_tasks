FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9 --activate

FROM base AS builder
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json tsconfig.base.json .npmrc ./
COPY packages/shared-types ./packages/shared-types
COPY apps/server ./apps/server
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @nexus/server exec tsc

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json .npmrc ./
COPY packages/shared-types ./packages/shared-types
COPY apps/server/package.json ./apps/server/
RUN pnpm install --prod --frozen-lockfile
COPY --from=builder /app/apps/server/dist ./apps/server/dist
EXPOSE 4000
CMD ["node", "apps/server/dist/apps/server/src/index.js"]
