# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:20-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable

# Install deps first (layer caching): only busts when manifests change.
# Yarn 4 comes from the version pinned in .yarnrc.yml / .yarn/releases.
COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn/ .yarn/
RUN yarn install --immutable

# Build the Next.js app
COPY . .
RUN yarn build

# ---- Runtime stage ----
FROM node:20-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3200
RUN corepack enable \
 && groupadd -g 1001 nodejs \
 && useradd -u 1001 -g nodejs -m nextjs

COPY --from=build /app/package.json /app/yarn.lock /app/.yarnrc.yml /app/next.config.js ./
COPY --from=build /app/.yarn/ ./.yarn/
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public

USER nextjs
EXPOSE 3200
CMD ["yarn", "start"]
