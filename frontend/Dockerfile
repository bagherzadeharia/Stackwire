# ==============================================================================
# Multi-Stage Dockerfile for Hyperthread React Frontend
# Targets:
#   - dev   : Development with live Vite HMR, hot reloading, and volume binding
#   - stage : Pre-production testing environment served via Nginx (staging config)
#   - prod  : Production-grade optimized, hardened Nginx image with asset caching
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Base Node environment & dependency caching
# ------------------------------------------------------------------------------
FROM node:22-alpine AS base
WORKDIR /app

# Install standard libc & build essentials if required by native dependencies
RUN apk add --no-cache libc6-compat

# Copy dependency manifests
COPY package.json ./

# ------------------------------------------------------------------------------
# Stage 2: Development target (`dev`)
# ------------------------------------------------------------------------------
FROM base AS dev
WORKDIR /app

# Install all dependencies (including devDependencies for TypeScript & Vite)
RUN npm install

# Copy source code (can be overridden by volume mount in docker-compose.dev.yml)
COPY . .

ENV NODE_ENV=development
ENV PORT=3000
EXPOSE 3000

# Start Vite dev server with external host binding
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]

# ------------------------------------------------------------------------------
# Stage 3: Builder target (`builder`)
# ------------------------------------------------------------------------------
FROM base AS builder
WORKDIR /app

# Install all dependencies required for building
RUN npm install

# Copy project source
COPY . .

# Build-time environment variables for Vite bundle compilation
ARG VITE_API_MODE=mock
ARG VITE_DRF_BASE_URL=http://127.0.0.1:8000

ENV VITE_API_MODE=${VITE_API_MODE}
ENV VITE_DRF_BASE_URL=${VITE_DRF_BASE_URL}

# Run TypeScript compilation and Vite production build
RUN npm run build

# ------------------------------------------------------------------------------
# Stage 4: Staging target (`stage`)
# ------------------------------------------------------------------------------
FROM nginx:1.27-alpine AS stage

# Replace default Nginx configuration with staging setup
COPY nginx/nginx.stage.conf /etc/nginx/conf.d/default.conf

# Copy compiled static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Staging healthcheck probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://localhost/healthz || exit 1

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

# ------------------------------------------------------------------------------
# Stage 5: Production target (`prod`)
# ------------------------------------------------------------------------------
FROM nginx:1.27-alpine AS prod

# Replace default Nginx configuration with production-hardened setup
COPY nginx/nginx.prod.conf /etc/nginx/conf.d/default.conf

# Copy compiled static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Production healthcheck probe
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://localhost/healthz || exit 1

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
