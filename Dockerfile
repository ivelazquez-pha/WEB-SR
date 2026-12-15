# syntax=docker/dockerfile:1
# Imagen única: Astro (páginas estáticas prerenderizadas + endpoints /api/*) servido por Node.
FROM node:24-bookworm-slim AS base
WORKDIR /app
RUN npm install -g pnpm@11.23.0

# Dependencias completas (para compilar)
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Compilación
FROM deps AS build
COPY . .
RUN pnpm build

# Solo dependencias de producción (incluye better-sqlite3 y sharp con sus binarios)
FROM base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

# Imagen final: sin pnpm ni código fuente, usuario sin privilegios
FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321 DATA_DIR=/data TRUST_PROXY=true
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
RUN mkdir -p /data && chown -R node:node /data
USER node
VOLUME /data
EXPOSE 4321
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/server/entry.mjs"]
