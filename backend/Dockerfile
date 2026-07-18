FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS build
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY backend/package.json ./backend/
RUN pnpm install --filter backend... --frozen-lockfile
COPY backend ./backend
RUN pnpm --filter backend build
RUN pnpm --filter backend deploy --prod --legacy /prod/backend

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build /prod/backend/node_modules ./node_modules
COPY --from=build /app/backend/dist ./dist
COPY --from=build /app/backend/package.json ./package.json
EXPOSE 3000
CMD ["node", "dist/main"]
