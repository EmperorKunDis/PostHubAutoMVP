"""
Django test settings for PostHub project.

These settings are optimized for running tests quickly.
"""

from datetime import timedelta

from .base import *  # noqa: F401, F403
from .base import REST_FRAMEWORK, SIMPLE_JWT, env  # noqa: F401

# =============================================================================
# TEST-SPECIFIC SETTINGS
# =============================================================================

DEBUG = False

# Faster password hashing for tests
PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.MD5PasswordHasher",
]

# Use in-memory SQLite for faster tests (optional - can use PostgreSQL too)
# Uncomment below to use SQLite for tests
# DATABASES = {
#     'default': {
#         'ENGINE': 'django.db.backends.sqlite3',
#         'NAME': ':memory:',
#     }
# }

# Use PostgreSQL for tests to match production
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": env("POSTGRES_DB", default="posthub_test"),
        "USER": env("POSTGRES_USER", default="posthub"),
        "PASSWORD": env("POSTGRES_PASSWORD", default="posthub_dev"),
        "HOST": env("POSTGRES_HOST", default="localhost"),
        "PORT": env("POSTGRES_PORT", default="5432"),
        "TEST": {
            "NAME": "posthub_test",
        },
    }
}

# Disable cache during tests
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
    }
}

# Disable Celery tasks during tests - run synchronously
CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True

# Disable throttling during tests
REST_FRAMEWORK["DEFAULT_THROTTLE_CLASSES"] = []
REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"] = {}

# Use console email backend for tests
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"

# Disable logging during tests
LOGGING = {
    "version": 1,
    "disable_existing_loggers": True,
    "handlers": {
        "null": {
            "class": "logging.NullHandler",
        },
    },
    "root": {
        "handlers": ["null"],
        "level": "DEBUG",
    },
}

# Stripe test mode
STRIPE_LIVE_MODE = False
STRIPE_TEST_SECRET_KEY = "sk_test_fake_key_for_testing"
STRIPE_TEST_PUBLIC_KEY = "pk_test_fake_key_for_testing"

# JWT faster expiration for tests
SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"] = timedelta(minutes=5)
SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"] = timedelta(hours=1)
