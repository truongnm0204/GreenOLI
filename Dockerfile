# GreenOLI production-like image (Next.js 15 + Payload CMS 3)
# Runner uses prod node_modules + `next start` so `payload migrate` works at boot.

FROM public.ecr.aws/docker/library/node:20-bookworm-slim AS base
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    libc6 \
    openssl \
  && rm -rf /var/lib/apt/lists/*

# ---- dependencies (full, for build) ----
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# ---- production dependencies only (for runner + payload CLI) ----
FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ---- build ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Next/Payload require these at build time; runtime overrides via compose.
ARG PAYLOAD_SECRET=build-time-secret-change-at-runtime
# Build-time placeholder only — no live DB during image build.
ARG DATABASE_URI=postgresql://build:build@127.0.0.1:5432/build
ARG NEXT_PUBLIC_SERVER_URL=http://localhost:3000
ENV PAYLOAD_SECRET=$PAYLOAD_SECRET
ENV DATABASE_URI=$DATABASE_URI
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL

# Docker image build has no Postgres: CMS queries return empty during this build only,
# then the empty prerendered pages are deleted so the first request renders them from
# the real DB and caches them (ISR).
RUN BUILD_WITHOUT_DB=1 npm run build && node docker/remove-dbless-prerender.mjs

# JS/CSS/font + public/ with precompressed .br/.gz, served by Caddy (see docker-entrypoint.sh).
RUN node docker/export-static.mjs

# ---- runner ----
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# gosu: entrypoint starts as root to chown volume mounts, then drops to nextjs.
RUN apt-get update \
  && apt-get install -y --no-install-recommends gosu \
  && rm -rf /var/lib/apt/lists/* \
  && groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs \
  && mkdir -p public/media public/documents \
  && chown -R nextjs:nodejs public

# Use COPY --chown instead of chown -R on huge node_modules (export was timing out).
COPY --from=prod-deps --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/package.json /app/package-lock.json ./
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder /app/static-export ./static-export
COPY --from=builder --chown=nextjs:nodejs /app/payload.config.ts ./payload.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/src ./src
COPY --from=builder --chown=nextjs:nodejs /app/next.config.ts /app/cache-handler.cjs ./
COPY --from=builder --chown=nextjs:nodejs /app/tsconfig.json ./tsconfig.json
COPY --from=builder --chown=nextjs:nodejs /app/next-env.d.ts ./next-env.d.ts

COPY --chown=nextjs:nodejs docker/warm-cache.mjs docker/publish-static.mjs ./docker/
COPY docker/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh \
  && chown nextjs:nodejs /usr/local/bin/docker-entrypoint.sh

# Start as root so entrypoint can chown named volumes, then gosu → nextjs.
# Do NOT set USER nextjs here — that would prevent volume chown on boot.
EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npm", "run", "start"]
