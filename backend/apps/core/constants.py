"""
Application-wide constants for PostHub.

Centralizes configuration values that might otherwise be hardcoded.
For environment-specific config, use Django settings instead.
"""

# =============================================================================
# SOCIAL PLATFORM LIMITS
# =============================================================================

# Platform character limits (actual platform limits)
PLATFORM_CHAR_LIMITS = {
    "twitter": 280,
    "facebook": 63206,
    "instagram": 2200,
    "linkedin": 3000,
    "tiktok": 2200,
}

# Platform image limits (max images per post)
PLATFORM_IMAGE_LIMITS = {
    "twitter": 4,
    "facebook": 10,
    "instagram": 10,
    "linkedin": 9,
    "tiktok": 0,  # No images, video only
}

# Platform video support
PLATFORM_VIDEO_SUPPORT = {
    "twitter": True,
    "facebook": True,
    "instagram": True,
    "linkedin": True,
    "tiktok": True,
}

# AI generation target lengths (shorter for readability)
PLATFORM_AI_TARGET_LENGTHS = {
    "twitter": 280,
    "facebook": 500,
    "instagram": 2200,
    "linkedin": 700,
    "tiktok": 300,
}


def get_platform_limits(platform: str) -> dict:
    """
    Get all limits for a platform.

    Args:
        platform: Platform name (lowercase)

    Returns:
        Dict with chars, images, video keys
    """
    platform = platform.lower()
    return {
        "chars": PLATFORM_CHAR_LIMITS.get(platform, 280),
        "images": PLATFORM_IMAGE_LIMITS.get(platform, 1),
        "video": PLATFORM_VIDEO_SUPPORT.get(platform, False),
    }


def get_ai_target_length(platform: str) -> int:
    """
    Get AI generation target length for a platform.

    Args:
        platform: Platform name (lowercase)

    Returns:
        Target character count for AI generation
    """
    return PLATFORM_AI_TARGET_LENGTHS.get(platform.lower(), 500)


# =============================================================================
# CONTENT LIMITS
# =============================================================================

# Maximum hashtags per social post
MAX_HASHTAGS_PER_POST = 15

# Blog post limits
MIN_BLOG_WORD_COUNT = 300
MAX_BLOG_WORD_COUNT = 5000

# =============================================================================
# AI GENERATION DEFAULTS
# =============================================================================

DEFAULT_PERSONA_COUNT = 6
DEFAULT_TOPICS_PER_MONTH = 4
DEFAULT_SOCIAL_PLATFORMS = ["facebook", "instagram", "linkedin"]

# =============================================================================
# RETRY AND TIMING
# =============================================================================

# Celery task retry defaults
DEFAULT_TASK_MAX_RETRIES = 3
DEFAULT_TASK_RETRY_DELAY = 60  # seconds

# AI task exponential backoff base
AI_TASK_BACKOFF_BASE = 60  # seconds

# Rate limit longer delay
AI_RATE_LIMIT_DELAY = 300  # seconds (5 minutes)
