#!/bin/bash
# =============================================================================
# PostHub Kubernetes Initial Setup Script
# Run this script once to set up the Kubernetes cluster
# =============================================================================

set -e

echo "=========================================="
echo "PostHub Kubernetes Setup"
echo "=========================================="

# Check if kubectl is available
if ! command -v kubectl &> /dev/null; then
    echo "Error: kubectl is not installed"
    exit 1
fi

# Check if connected to cluster
if ! kubectl cluster-info &> /dev/null; then
    echo "Error: Not connected to a Kubernetes cluster"
    exit 1
fi

echo "Creating namespace..."
kubectl apply -f k8s/namespace.yaml

echo "Creating ConfigMap..."
kubectl apply -f k8s/configmap.yaml

echo ""
echo "=========================================="
echo "IMPORTANT: Create secrets manually!"
echo "=========================================="
echo "1. Copy k8s/secrets.yaml.template to k8s/secrets.yaml"
echo "2. Fill in actual secret values"
echo "3. Run: kubectl apply -f k8s/secrets.yaml"
echo ""
read -p "Press Enter after creating secrets..."

echo "Deploying Redis..."
kubectl apply -f k8s/redis-deployment.yaml
kubectl rollout status deployment/redis -n posthub --timeout=120s

echo "Deploying API..."
kubectl apply -f k8s/backend-deployment.yaml
kubectl rollout status deployment/api -n posthub --timeout=300s

echo "Running database migrations..."
kubectl exec deployment/api -n posthub -- python manage.py migrate --noinput

echo "Deploying Celery workers..."
kubectl apply -f k8s/celery-deployment.yaml
kubectl rollout status deployment/celery-worker -n posthub --timeout=180s
kubectl rollout status deployment/celery-worker-ai -n posthub --timeout=180s
kubectl rollout status deployment/celery-beat -n posthub --timeout=180s

echo "Deploying Frontend..."
kubectl apply -f k8s/frontend-deployment.yaml
kubectl rollout status deployment/frontend -n posthub --timeout=180s

echo "Creating Ingress..."
kubectl apply -f k8s/ingress.yaml

echo "Applying network policies..."
kubectl apply -f k8s/network-policy.yaml

echo ""
echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "Check status with:"
echo "  kubectl get pods -n posthub"
echo "  kubectl get services -n posthub"
echo "  kubectl get ingress -n posthub"
echo ""
echo "View logs with:"
echo "  kubectl logs -f deployment/api -n posthub"
echo ""
