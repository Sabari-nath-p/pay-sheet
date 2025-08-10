# ==============================================
# PAYSHEET API - MULTI-STAGE DOCKERFILE
# ==============================================

# Base Node.js image
FROM node:18-alpine AS base

# Install dependencies for native modules and tools (including OpenSSL)
RUN apk add --no-cache python3 make g++ curl dumb-init openssl openssl-dev

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# ==============================================
# DEPENDENCIES STAGE
# ==============================================
FROM base AS dependencies

# Install all dependencies (including dev dependencies)
RUN npm ci --include=dev

# Generate Prisma client
RUN npx prisma generate

# ==============================================
# DEVELOPMENT STAGE
# ==============================================
FROM dependencies AS development

# Copy source code
COPY . .

# Create directories
RUN mkdir -p /app/logs /app/uploads

# Expose development port
EXPOSE 3000

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

# Development command (will be overridden by docker-compose)
CMD ["npm", "run", "start:dev"]

# ==============================================
# BUILD STAGE
# ==============================================
FROM dependencies AS build

# Copy source code
COPY . .

# Build the application
RUN npm run build

# ==============================================
# PRODUCTION STAGE
# ==============================================
FROM base AS production

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force

# Generate Prisma client for production
RUN npx prisma generate

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

# Copy built application from build stage
COPY --from=build --chown=nestjs:nodejs /app/dist ./dist
COPY --from=build --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=build --chown=nestjs:nodejs /app/prisma ./prisma
COPY --from=build --chown=nestjs:nodejs /app/package*.json ./

# Create directories and set permissions
RUN mkdir -p /app/logs /app/uploads && \
    chown -R nestjs:nodejs /app/logs /app/uploads

# Switch to non-root user
USER nestjs

# Expose production port
EXPOSE 3000

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

# Production command
CMD ["dumb-init", "node", "dist/main.js"]

# ==============================================
# TEST STAGE
# ==============================================
FROM dependencies AS test

# Copy source code
COPY . .

# Create test directories
RUN mkdir -p /app/logs /app/uploads

# Expose test port
EXPOSE 3001

# Test command
CMD ["npm", "run", "test"]
