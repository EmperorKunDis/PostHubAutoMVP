"""
Django development settings for PostHub project.

These settings extend base.py and are used for local development.
"""

import socket

from .base import *  # noqa: F401, F403

# =============================================================================
# DEBUG SETTINGS
# =============================================================================

DEBUG = True

ALLOWED_HOSTS = ["*"]

# =============================================================================
# INSTALLED APPS - Development additions
# =============================================================================

INSTALLED_APPS += [  # noqa: F405
    "debug_toolbar",
    "django_extensions",
]

# =============================================================================
# MIDDLEWARE - Development additions
# =============================================================================

MIDDLEWARE = [
    "debug_toolbar.middleware.DebugToolbarMiddleware",
] + MIDDLEWARE  # noqa: F405

# =============================================================================
# DEBUG TOOLBAR
# =============================================================================

INTERNAL_IPS = [
    "127.0.0.1",
    "localhost",
]

# Docker internal IP
try:
    hostname, _, ips = socket.gethostbyname_ex(socket.gethostname())
    INTERNAL_IPS += [ip[: ip.rfind(".")] + ".1" for ip in ips]
except socket.error:
    pass

DEBUG_TOOLBAR_CONFIG = {
    "SHOW_TOOLBAR_CALLBACK": lambda request: DEBUG,
}

# =============================================================================
# CORS - Allow all origins in development
# =============================================================================

CORS_ALLOW_ALL_ORIGINS = True

# =============================================================================
# EMAIL - Use console backend in development
# =============================================================================

EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

# =============================================================================
# CACHING - Use local memory cache in development
# =============================================================================

# Override to use Redis if available, fallback to local memory
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": env("REDIS_CACHE_URL", default="redis://redis:6379/1"),  # noqa: F405
    }
}

# =============================================================================
# LOGGING - More verbose in development
# =============================================================================

LOGGING["root"]["level"] = "DEBUG"  # noqa: F405
LOGGING["loggers"]["django.db.backends"] = {  # noqa: F405
    "handlers": ["console"],
    "level": "DEBUG",
    "propagate": False,
}

# =============================================================================
# CELERY - Allow synchronous execution for testing
# =============================================================================

CELERY_TASK_ALWAYS_EAGER = env.bool("CELERY_TASK_ALWAYS_EAGER", default=False)  # noqa: F405
CELERY_TASK_EAGER_PROPAGATES = True

# =============================================================================
# STRIPE - Use test mode
# =============================================================================

STRIPE_LIVE_MODE = False

# =============================================================================
# REST FRAMEWORK - Enable browsable API
# =============================================================================

REST_FRAMEWORK["DEFAULT_RENDERER_CLASSES"] = [  # noqa: F405
    "rest_framework.renderers.JSONRenderer",
    "rest_framework.renderers.BrowsableAPIRenderer",
]

# Disable throttling in development
REST_FRAMEWORK["DEFAULT_THROTTLE_CLASSES"] = []  # noqa: F405

# =============================================================================
# CSP - Report-only in development
# =============================================================================

CSP_REPORT_ONLY = True  # Don't enforce, just report violations
