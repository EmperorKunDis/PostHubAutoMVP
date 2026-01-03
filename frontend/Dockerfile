# Production Dockerfile for PostHub Frontend (Angular)
# Multi-stage build: Node for building, Nginx for serving

# =============================================================================
# BUILD STAGE - Build Angular application
# =============================================================================
FROM node:20-alpine as builder

WORKDIR /app

# Install Angular CLI globally
RUN npm install -g @angular/cli@17

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci --prefer-offline

# Copy source code
COPY . .

# Build argument for version tagging
ARG VERSION=latest
ENV VERSION=${VERSION}

# Build production version
RUN ng build --configuration=production

# =============================================================================
# PRODUCTION STAGE - Serve with Nginx
# =============================================================================
FROM nginx:1.25-alpine as production

# Install envsubst for environment variable substitution
RUN apk add --no-cache gettext

# Copy custom nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built application from builder stage
COPY --from=builder /app/dist/posthub/browser /usr/share/nginx/html

# Copy entrypoint script for runtime env substitution
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Create non-root user
RUN adduser -D -s /bin/sh nginx-user && \
    chown -R nginx-user:nginx-user /usr/share/nginx/html && \
    chown -R nginx-user:nginx-user /var/cache/nginx && \
    chown -R nginx-user:nginx-user /var/log/nginx && \
    touch /var/run/nginx.pid && \
    chown -R nginx-user:nginx-user /var/run/nginx.pid

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/health || exit 1

# Use entrypoint for env substitution
ENTRYPOINT ["/docker-entrypoint.sh"]

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
