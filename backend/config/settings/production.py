"""
Django production settings for PostHub project.

These settings extend base.py and are optimized for production deployment.
Security-focused with strict validation.
"""

from .base import *  # noqa: F401, F403

# =============================================================================
# DEBUG - Must be False in production
# =============================================================================

DEBUG = False

# =============================================================================
# PROMETHEUS MONITORING
# =============================================================================

INSTALLED_APPS += ["django_prometheus"]  # noqa: F405

# Prometheus middleware must wrap all other middleware
MIDDLEWARE = (
    [
        "django_prometheus.middleware.PrometheusBeforeMiddleware",
    ]
    + MIDDLEWARE
    + [  # noqa: F405
        "django_prometheus.middleware.PrometheusAfterMiddleware",
    ]
)

# =============================================================================
# ALLOWED HOSTS - Must be explicitly set
# =============================================================================

ALLOWED_HOSTS = env.list("ALLOWED_HOSTS")  # noqa: F405

if not ALLOWED_HOSTS:
    raise ValueError("ALLOWED_HOSTS must be set in production")

# =============================================================================
# SECURITY SETTINGS
# =============================================================================

# HTTPS settings
SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True

# HSTS
SECURE_HSTS_SECONDS = 31536000  # 1 year
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

# Content Security
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_BROWSER_XSS_FILTER = True
X_FRAME_OPTIONS = "DENY"

# =============================================================================
# SECRET KEY - Must be set from environment
# =============================================================================

SECRET_KEY = env("SECRET_KEY")  # noqa: F405

if SECRET_KEY == "django-insecure-change-me-in-production":
    raise ValueError("SECRET_KEY must be changed in production")

# =============================================================================
# DATABASE - Use connection pooling
# =============================================================================

DATABASES["default"]["CONN_MAX_AGE"] = 300  # noqa: F405
DATABASES["default"]["CONN_HEALTH_CHECKS"] = True  # noqa: F405

# =============================================================================
# CACHING - Use Redis
# =============================================================================

CACHES = {
    "default": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": env("REDIS_CACHE_URL"),  # noqa: F405
        "OPTIONS": {
            "CLIENT_CLASS": "django_redis.client.DefaultClient",
        },
    }
}

# =============================================================================
# SESSION - Use cache-backed sessions
# =============================================================================

SESSION_ENGINE = "django.contrib.sessions.backends.cache"
SESSION_CACHE_ALIAS = "default"

# =============================================================================
# CORS - Strict origins only
# =============================================================================

CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOWED_ORIGINS = env.list("CORS_ALLOWED_ORIGINS")  # noqa: F405

# =============================================================================
# CSRF - Production origins
# =============================================================================

CSRF_TRUSTED_ORIGINS = env.list("CSRF_TRUSTED_ORIGINS")  # noqa: F405
if not CSRF_TRUSTED_ORIGINS:
    raise ValueError("CSRF_TRUSTED_ORIGINS must be set in production")

# Cookie domain (for cross-subdomain cookie sharing)
# Set to ".posthub.work" to share cookies between posthub.work and api.posthub.work
# Leave as None if frontend and backend on same domain
SESSION_COOKIE_DOMAIN = env("SESSION_COOKIE_DOMAIN", default=None)  # noqa: F405
CSRF_COOKIE_DOMAIN = SESSION_COOKIE_DOMAIN

# =============================================================================
# STRIPE - Production mode
# =============================================================================

STRIPE_LIVE_MODE = True
STRIPE_LIVE_PUBLIC_KEY = env("STRIPE_PUBLIC_KEY")  # noqa: F405
STRIPE_LIVE_SECRET_KEY = env("STRIPE_SECRET_KEY")  # noqa: F405

# =============================================================================
# SENTRY - Error tracking
# =============================================================================

SENTRY_DSN = env("SENTRY_DSN", default="")  # noqa: F405

if SENTRY_DSN:
    import sentry_sdk
    from sentry_sdk.integrations.celery import CeleryIntegration
    from sentry_sdk.integrations.django import DjangoIntegration
    from sentry_sdk.integrations.redis import RedisIntegration

    sentry_sdk.init(
        dsn=SENTRY_DSN,
        integrations=[
            DjangoIntegration(),
            CeleryIntegration(),
            RedisIntegration(),
        ],
        traces_sample_rate=0.1,
        send_default_pii=False,
        environment="production",
    )

# =============================================================================
# LOGGING - Production logging
# =============================================================================

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "json": {
            "()": "pythonjsonlogger.jsonlogger.JsonFormatter",
            "format": "%(asctime)s %(levelname)s %(name)s %(message)s",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "json",
        },
    },
    "root": {
        "handlers": ["console"],
        "level": "INFO",
    },
    "loggers": {
        "django": {
            "handlers": ["console"],
            "level": "WARNING",
            "propagate": False,
        },
        "apps": {
            "handlers": ["console"],
            "level": "INFO",
            "propagate": False,
        },
    },
}

# =============================================================================
# STATIC FILES - Use cloud storage
# =============================================================================

# If using S3/GCS for static files, configure here
# STATICFILES_STORAGE = 'storages.backends.s3boto3.S3Boto3Storage'
# AWS_ACCESS_KEY_ID = env('AWS_ACCESS_KEY_ID')
# AWS_SECRET_ACCESS_KEY = env('AWS_SECRET_ACCESS_KEY')
# AWS_STORAGE_BUCKET_NAME = env('AWS_STORAGE_BUCKET_NAME')
# AWS_S3_REGION_NAME = env('AWS_S3_REGION_NAME')

# =============================================================================
# REST FRAMEWORK - Production optimizations
# =============================================================================

REST_FRAMEWORK["DEFAULT_RENDERER_CLASSES"] = [  # noqa: F405
    "rest_framework.renderers.JSONRenderer",
]

# Stricter throttling in production
REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"] = {  # noqa: F405
    "anon": "50/hour",
    "user": "500/hour",
}

# =============================================================================
# CONTENT SECURITY POLICY (CSP)
# =============================================================================

# CSP Directives for production security
CSP_DEFAULT_SRC = ("'self'",)

# Scripts: Allow self + Stripe
CSP_SCRIPT_SRC = (
    "'self'",
    "https://js.stripe.com",  # Stripe payments
)

# Styles: Allow self + inline (Angular) + Google Fonts
CSP_STYLE_SRC = (
    "'self'",
    "'unsafe-inline'",  # Required for Angular component styles
    "https://fonts.googleapis.com",
)

# Fonts: Allow self + data URIs + Google Fonts
CSP_FONT_SRC = (
    "'self'",
    "data:",
    "https://fonts.gstatic.com",
    "https://fonts.googleapis.com",
)

# Images: Allow self + data/blob + HTTPS (for user uploads)
CSP_IMG_SRC = (
    "'self'",
    "data:",
    "blob:",
    "https:",  # Allow HTTPS images
)

# AJAX/WebSocket connections: Allow self + external APIs
CSP_CONNECT_SRC = (
    "'self'",
    "https://api.stripe.com",  # Stripe API
    "https://api.perplexity.ai",  # Perplexity AI
    "https://generativelanguage.googleapis.com",  # Google Gemini
    env("FRONTEND_URL", default="https://posthub.work"),  # noqa: F405
)

# Frames: Only Stripe iframes
CSP_FRAME_SRC = (
    "https://js.stripe.com",
    "https://hooks.stripe.com",
)

# Web Workers
CSP_WORKER_SRC = ("'self'", "blob:")

# Manifest
CSP_MANIFEST_SRC = ("'self'",)

# Objects (Flash, etc.)
CSP_OBJECT_SRC = ("'none'",)

# Report-only mode for initial deployment (test first!)
CSP_REPORT_ONLY = env.bool("CSP_REPORT_ONLY", default=True)  # noqa: F405

# Optional: Report violations to this endpoint
# CSP_REPORT_URI = "/api/v1/csp-violations/"
