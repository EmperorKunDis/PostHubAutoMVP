#!/bin/bash
# =============================================================================
# PostHub SSL Certificate Setup Script (Let's Encrypt)
# Run this after initial deployment to set up SSL
# =============================================================================

set -e

DOMAIN="posthub.work"
EMAIL="admin@posthub.work"

echo "=========================================="
echo "PostHub SSL Setup (Let's Encrypt)"
echo "=========================================="

# Create certbot directories
mkdir -p certbot/conf certbot/www

# Stop nginx temporarily for initial certificate
docker-compose -f docker-compose.prod.yml stop nginx

# Get initial certificate using standalone mode
docker run -it --rm \
    -v "$(pwd)/certbot/conf:/etc/letsencrypt" \
    -v "$(pwd)/certbot/www:/var/www/certbot" \
    -p 80:80 \
    certbot/certbot certonly \
    --standalone \
    --email $EMAIL \
    --agree-tos \
    --no-eff-email \
    -d $DOMAIN \
    -d www.$DOMAIN

# Start nginx with SSL
docker-compose -f docker-compose.prod.yml up -d nginx

echo ""
echo "=========================================="
echo "SSL Setup Complete!"
echo "=========================================="
echo ""
echo "Certificate renewal is handled automatically by the certbot container."
echo ""
echo "To test renewal:"
echo "  docker-compose -f docker-compose.prod.yml exec certbot certbot renew --dry-run"
echo ""
