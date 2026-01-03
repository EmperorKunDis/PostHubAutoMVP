#!/bin/bash
# =============================================================================
# PostHub Docker Compose Production Deployment Script
# Use this for single-server deployments (not Kubernetes)
# =============================================================================

set -e

echo "=========================================="
echo "PostHub Docker Compose Deployment"
echo "=========================================="

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    if ! command -v docker &> /dev/null; then
        echo "Error: Docker is not installed"
        exit 1
    fi
    COMPOSE_CMD="docker compose"
else
    COMPOSE_CMD="docker-compose"
fi

# Check for production env file
if [ ! -f ".env.production" ]; then
    echo "Error: .env.production file not found"
    echo "Copy .env.production.template and fill in your values"
    exit 1
fi

# Load environment variables
export $(grep -v '^#' .env.production | xargs)

echo "Building images..."
$COMPOSE_CMD -f docker-compose.prod.yml build

echo "Starting services..."
$COMPOSE_CMD -f docker-compose.prod.yml up -d

echo "Waiting for database..."
sleep 10

echo "Running migrations..."
$COMPOSE_CMD -f docker-compose.prod.yml exec -T api python manage.py migrate --noinput

echo "Collecting static files..."
$COMPOSE_CMD -f docker-compose.prod.yml exec -T api python manage.py collectstatic --noinput

echo ""
echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "Check status with:"
echo "  $COMPOSE_CMD -f docker-compose.prod.yml ps"
echo ""
echo "View logs with:"
echo "  $COMPOSE_CMD -f docker-compose.prod.yml logs -f api"
echo ""
echo "Stop services with:"
echo "  $COMPOSE_CMD -f docker-compose.prod.yml down"
echo ""
