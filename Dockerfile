# The page. Build from the repository root: docker build -t bundle-builder-web .
FROM node:24-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Only the package files, so this layer is reused until a dependency changes.
FROM base AS deps
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
RUN --mount=type=cache,target=/root/.npm \
    npm ci --ignore-scripts --no-audit --no-fund --include-workspace-root -w bundle-builder-shared

FROM deps AS build
COPY shared shared
RUN npm run build -w bundle-builder-shared
COPY next.config.ts tsconfig.json ./
COPY public public
COPY src src
RUN NEXT_OUTPUT=standalone npm run build

# Only the server and the files it needs, without node_modules or source.
FROM base AS runtime
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static .next/static
COPY --from=build --chown=node:node /app/public public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/ || exit 1
CMD ["node", "server.js"]
