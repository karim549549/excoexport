# The API. Build from the repository root: docker build -f backend/Dockerfile -t bundle-builder-api .
FROM node:24-alpine AS base
WORKDIR /app

# Only the package files, so this layer is reused until a dependency changes.
FROM base AS deps
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
RUN --mount=type=cache,target=/root/.npm \
    npm ci --ignore-scripts --no-audit --no-fund -w bundle-builder-shared -w @bundle-builder/backend

FROM deps AS build
COPY shared shared
RUN npm run build -w bundle-builder-shared
COPY backend backend
RUN npm run build -w @bundle-builder/backend

FROM deps AS production-deps
RUN npm prune --omit=dev --omit=optional --omit=peer --ignore-scripts --no-audit --no-fund -w bundle-builder-shared -w @bundle-builder/backend \
    && mkdir -p backend/node_modules

FROM base AS runtime
ENV NODE_ENV=production PORT=4000
COPY --from=production-deps /app/node_modules node_modules
COPY --from=production-deps /app/backend/node_modules backend/node_modules
COPY --from=build /app/shared/package.json shared/
COPY --from=build /app/shared/data shared/data
COPY --from=build /app/shared/dist shared/dist
COPY --from=build /app/backend/package.json backend/
COPY --from=build /app/backend/drizzle backend/drizzle
COPY --from=build /app/backend/dist backend/dist
WORKDIR /app/backend
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -q -O /dev/null http://127.0.0.1:4000/health || exit 1
CMD ["node", "dist/main"]
