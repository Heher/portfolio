# # syntax = docker/dockerfile:1

# # Adjust NODE_VERSION as desired
# ARG NODE_VERSION=25.2.1
# FROM node:${NODE_VERSION}-slim AS base

# LABEL fly_launch_runtime="Node.js"

# # Node.js app lives here
# WORKDIR /app

# # Set production environment
# ENV NODE_ENV="production"

# # Install pnpm
# ARG PNPM_VERSION=10.28.0
# RUN npm install -g pnpm@$PNPM_VERSION


# # Throw-away build stage to reduce size of final image
# FROM base AS build

# # Unset NODE_ENV for build stage to ensure devDependencies are installed
# ENV NODE_ENV=

# # Install packages needed to build node modules
# RUN apt-get update -qq && \
#     apt-get install --no-install-recommends -y build-essential node-gyp pkg-config python-is-python3

# # Copy workspace configuration and package files
# COPY pnpm-workspace.yaml ./
# COPY package.json pnpm-lock.yaml ./

# # Install node modules (including devDependencies needed for build)
# RUN pnpm install --frozen-lockfile --prod=false

# # Copy application code
# COPY . .

# # Build application
# RUN pnpm run build

# # Remove development dependencies
# RUN pnpm prune --prod


# # Final stage for app image
# FROM base

# # Copy built application
# COPY --from=build /app /app

# # Start the server by default, this can be overwritten at runtime
# EXPOSE 3000
# CMD [ "pnpm", "run", "start" ]

# Shared base: installs the pnpm version named by packageManager in package.json
FROM node:24-alpine AS base
WORKDIR /app
COPY package.json ./
RUN npm install -g "$(node -p "require('./package.json').packageManager")"

# Dependency stages copy only the manifests, so their install layers stay cached
# across code-only changes and are rebuilt only when dependencies change.
FROM base AS development-dependencies-env
COPY ./package.json pnpm-lock.yaml pnpm-workspace.yaml /app/
RUN pnpm install --frozen-lockfile

FROM base AS production-dependencies-env
COPY ./package.json pnpm-lock.yaml pnpm-workspace.yaml /app/
RUN pnpm install --frozen-lockfile --prod

FROM base AS build-env
# node_modules before the source, so this copy is cached too (.dockerignore keeps
# the local node_modules out of the source copy)
COPY --from=development-dependencies-env /app/node_modules /app/node_modules
COPY . /app/
# The Sentry DSN is public and goes into the browser bundle. The auth token only
# uploads source maps: a build secret, so it never lands in an image layer.
ARG VITE_SENTRY_DSN
# The commit being deployed: names the release the source maps belong to.
ARG SENTRY_RELEASE
RUN --mount=type=secret,id=SENTRY_AUTH_TOKEN \
  SENTRY_AUTH_TOKEN="$(cat /run/secrets/SENTRY_AUTH_TOKEN 2>/dev/null)" pnpm run build

FROM base
# Tailscale, so the board pages can reach Heher-Server on the tailnet (scripts/fly-start.sh).
RUN apk add --no-cache iptables ip6tables
COPY --from=docker.io/tailscale/tailscale:stable /usr/local/bin/tailscaled /usr/local/bin/tailscale /usr/local/bin/
COPY ./package.json pnpm-lock.yaml pnpm-workspace.yaml server.mjs instrument.server.mjs /app/
COPY scripts/fly-start.sh /app/scripts/
COPY --from=production-dependencies-env /app/node_modules /app/node_modules
COPY --from=build-env /app/build /app/build
# Start node directly: `pnpm run start` adds a pnpm process and a dependency
# check on every boot. HOST/PORT also come from fly*.toml [env].
ENV HOST=0.0.0.0
# Tags server errors with the deployed commit, like the browser bundle.
ARG SENTRY_RELEASE
ENV SENTRY_RELEASE=$SENTRY_RELEASE
# Sentry must load before the app to instrument it.
CMD ["sh", "scripts/fly-start.sh"]
