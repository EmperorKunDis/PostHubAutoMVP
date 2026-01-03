#!/bin/sh
set -e

# Runtime environment variable substitution for Angular
# Replaces placeholder values in the built JavaScript files

# Define default values
STRIPE_PUBLIC_KEY=${STRIPE_PUBLIC_KEY:-"pk_test_placeholder"}
SENTRY_DSN=${SENTRY_DSN:-""}
VERSION=${VERSION:-"latest"}

echo "Substituting environment variables..."
echo "  STRIPE_PUBLIC_KEY: ${STRIPE_PUBLIC_KEY:0:20}..."
echo "  SENTRY_DSN: ${SENTRY_DSN:0:30}..."
echo "  VERSION: ${VERSION}"

# Find and replace placeholders in JS files
for file in /usr/share/nginx/html/*.js; do
    if [ -f "$file" ]; then
        sed -i "s|__STRIPE_PUBLIC_KEY__|${STRIPE_PUBLIC_KEY}|g" "$file"
        sed -i "s|__SENTRY_DSN__|${SENTRY_DSN}|g" "$file"
        sed -i "s|__VERSION__|${VERSION}|g" "$file"
    fi
done

echo "Environment substitution complete."

# Execute the main command
exec "$@"
