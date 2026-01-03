# Multi-stage Dockerfile for PostHub Backend
# Stages: base -> development / builder -> production

# =============================================================================
# BASE STAGE - Common dependencies
# =============================================================================
FROM python:3.12-slim as base

# Prevent Python from writing pyc files and buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# =============================================================================
# DEVELOPMENT STAGE - Hot reload, dev tools
# =============================================================================
FROM base as development

# Install development dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for better caching
COPY requirements/base.txt requirements/base.txt
COPY requirements/development.txt requirements/development.txt

# Install Python packages
RUN pip install --upgrade pip && \
    pip install -r requirements/development.txt

# Copy the rest of the application
COPY . .

# Create non-root user for development
RUN useradd -m -u 1000 appuser && \
    chown -R appuser:appuser /app

# Default command for development
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]

# =============================================================================
# BUILDER STAGE - Build wheels for production
# =============================================================================
FROM base as builder

COPY requirements/base.txt requirements/base.txt
COPY requirements/production.txt requirements/production.txt

# Build wheels
RUN pip wheel --no-cache-dir --wheel-dir /wheels -r requirements/production.txt

# =============================================================================
# PRODUCTION STAGE - Minimal, optimized image
# =============================================================================
FROM python:3.12-slim as production

# Prevent Python from writing pyc files and buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Install only runtime dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy wheels from builder stage and install
COPY --from=builder /wheels /wheels
COPY requirements/base.txt requirements/base.txt
COPY requirements/production.txt requirements/production.txt
RUN pip install --upgrade pip && \
    pip install --no-cache-dir --find-links=/wheels -r requirements/production.txt && \
    rm -rf /wheels

# Create non-root user
RUN useradd -m -u 1000 appuser

# Copy application code
COPY --chown=appuser:appuser . .

# Set production settings
ENV DJANGO_SETTINGS_MODULE=config.settings.production

# Collect static files
RUN SECRET_KEY=build-only-key \
    DATABASE_URL=postgres://localhost/dummy \
    REDIS_CACHE_URL=redis://localhost:6379/0 \
    STRIPE_PUBLIC_KEY=pk_test_dummy \
    STRIPE_SECRET_KEY=sk_test_dummy \
    ALLOWED_HOSTS=localhost \
    CORS_ALLOWED_ORIGINS=http://localhost \
    CSRF_TRUSTED_ORIGINS=http://localhost \
    python manage.py collectstatic --noinput

# Switch to non-root user
USER appuser

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8000/healthz/ || exit 1

# Expose port
EXPOSE 8000

# Production command with gunicorn
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "4", "--threads", "2"]
