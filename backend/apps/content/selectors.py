"""
Content selectors for PostHub.

Complex read queries for content.
"""

from datetime import date
from typing import TYPE_CHECKING, Optional
from uuid import UUID

from django.db.models import Count, Q, QuerySet
from django.shortcuts import get_object_or_404

from .models import BlogPost, ContentStatus, ContentTemplate, ContentVersion, SocialPlatform, SocialPost, Topic

if TYPE_CHECKING:
    from apps.companies.models import Company
    from apps.personas.models import Persona


# =============================================================================
# TOPIC SELECTORS
# =============================================================================


def get_topics_for_company(
    *,
    company: "Company",
    status: str | None = None,
    month: date | None = None,
    persona: Optional["Persona"] = None,
) -> QuerySet[Topic]:
    """
    Get topics for a company with optional filters.

    Args:
        company: Company to filter by
        status: Optional status filter
        month: Optional month filter
        persona: Optional persona filter

    Returns:
        QuerySet of topics
    """
    qs = Topic.objects.filter(company=company)

    if status:
        qs = qs.filter(status=status)

    if month:
        qs = qs.filter(month=month)

    if persona:
        qs = qs.filter(persona=persona)

    return qs.select_related("persona", "company").order_by("-month", "week_number", "title")


def get_topic_by_id(
    *,
    topic_id: UUID,
    company: "Company",
) -> Topic:
    """Get a specific topic by ID."""
    return get_object_or_404(
        Topic.objects.select_related("persona", "company", "approved_by"), id=topic_id, company=company
    )


def get_pending_topics_for_company(*, company: "Company") -> QuerySet[Topic]:
    """Get topics pending approval."""
    return (
        Topic.objects.filter(company=company, status=ContentStatus.PENDING_APPROVAL)
        .select_related("persona")
        .order_by("-created_at")
    )


def get_approved_topics_without_posts(*, company: "Company") -> QuerySet[Topic]:
    """Get approved topics that don't have blog posts yet."""
    return (
        Topic.objects.filter(
            company=company,
            status=ContentStatus.APPROVED,
        )
        .exclude(blog_posts__status__in=[ContentStatus.DRAFT, ContentStatus.GENERATING, ContentStatus.PENDING_APPROVAL])
        .select_related("persona")
        .order_by("-month")
    )


def get_topics_for_month(*, company: "Company", month: date) -> QuerySet[Topic]:
    """Get all topics for a specific month."""
    return Topic.objects.filter(company=company, month=month).select_related("persona").order_by("week_number", "title")


# =============================================================================
# BLOG POST SELECTORS
# =============================================================================


def get_blog_posts_for_company(
    *,
    company: "Company",
    status: str | None = None,
    persona: Optional["Persona"] = None,
) -> QuerySet[BlogPost]:
    """
    Get blog posts for a company.

    Args:
        company: Company to filter by
        status: Optional status filter
        persona: Optional persona filter

    Returns:
        QuerySet of blog posts
    """
    qs = BlogPost.objects.filter(company=company)

    if status:
        qs = qs.filter(status=status)

    if persona:
        qs = qs.filter(persona=persona)

    return qs.select_related("persona", "topic", "topic__persona", "company").order_by("-created_at")


def get_blog_post_by_id(
    *,
    blog_post_id: UUID,
    company: "Company",
) -> BlogPost:
    """Get a specific blog post by ID."""
    return get_object_or_404(
        BlogPost.objects.select_related("persona", "topic", "company", "approved_by"), id=blog_post_id, company=company
    )


def get_blog_post_by_slug(
    *,
    slug: str,
    company: "Company",
) -> BlogPost:
    """Get a blog post by slug."""
    return get_object_or_404(BlogPost.objects.select_related("persona", "topic", "company"), slug=slug, company=company)


def get_pending_blog_posts_for_company(*, company: "Company") -> QuerySet[BlogPost]:
    """Get blog posts pending approval."""
    return (
        BlogPost.objects.filter(company=company, status=ContentStatus.PENDING_APPROVAL)
        .select_related("persona", "topic")
        .order_by("-created_at")
    )


def get_approved_blog_posts_without_social(*, company: "Company") -> QuerySet[BlogPost]:
    """Get approved blog posts without social posts generated."""
    return (
        BlogPost.objects.filter(
            company=company,
            status=ContentStatus.APPROVED,
        )
        .annotate(social_count=Count("social_posts"))
        .filter(social_count=0)
        .select_related("persona", "topic")
        .order_by("-approved_at")
    )


# =============================================================================
# SOCIAL POST SELECTORS
# =============================================================================


def get_social_posts_for_company(
    *,
    company: "Company",
    status: str | None = None,
    platform: str | None = None,
) -> QuerySet[SocialPost]:
    """
    Get social posts for a company.

    Args:
        company: Company to filter by
        status: Optional status filter
        platform: Optional platform filter

    Returns:
        QuerySet of social posts
    """
    qs = SocialPost.objects.filter(company=company)

    if status:
        qs = qs.filter(status=status)

    if platform:
        qs = qs.filter(platform=platform)

    return qs.select_related("blog_post", "blog_post__persona", "blog_post__topic", "company").order_by(
        "-scheduled_at", "-created_at"
    )


def get_social_post_by_id(
    *,
    social_post_id: UUID,
    company: "Company",
) -> SocialPost:
    """Get a specific social post by ID."""
    return get_object_or_404(
        SocialPost.objects.select_related("blog_post", "blog_post__persona", "company", "approved_by"),
        id=social_post_id,
        company=company,
    )


def get_pending_social_posts_for_company(*, company: "Company") -> QuerySet[SocialPost]:
    """Get social posts pending approval."""
    return (
        SocialPost.objects.filter(company=company, status=ContentStatus.PENDING_APPROVAL)
        .select_related("blog_post", "blog_post__persona")
        .order_by("-created_at")
    )


def get_scheduled_social_posts(
    *,
    company: "Company",
    platform: str | None = None,
) -> QuerySet[SocialPost]:
    """Get scheduled social posts."""
    qs = SocialPost.objects.filter(
        company=company,
        status=ContentStatus.APPROVED,
        scheduled_at__isnull=False,
    )

    if platform:
        qs = qs.filter(platform=platform)

    return qs.select_related("blog_post").order_by("scheduled_at")


def get_social_posts_for_blog_post(
    *,
    blog_post: BlogPost,
) -> QuerySet[SocialPost]:
    """Get all social posts for a blog post."""
    return SocialPost.objects.filter(blog_post=blog_post).order_by("platform", "-created_at")


# =============================================================================
# VERSION SELECTORS
# =============================================================================


def get_content_versions(
    *,
    content_type: str,
    content_id: UUID,
) -> QuerySet[ContentVersion]:
    """Get all versions for a piece of content."""
    return (
        ContentVersion.objects.filter(content_type=content_type, content_id=content_id)
        .select_related("changed_by")
        .order_by("-version_number")
    )


def get_latest_version(
    *,
    content_type: str,
    content_id: UUID,
) -> ContentVersion | None:
    """Get the latest version for a piece of content."""
    return (
        ContentVersion.objects.filter(content_type=content_type, content_id=content_id)
        .order_by("-version_number")
        .first()
    )


# =============================================================================
# DASHBOARD/STATS SELECTORS
# =============================================================================


def get_content_stats_for_company(*, company: "Company") -> dict:
    """Get content statistics for a company."""
    topics = Topic.objects.filter(company=company)
    blog_posts = BlogPost.objects.filter(company=company)
    social_posts = SocialPost.objects.filter(company=company)

    return {
        "topics": {
            "total": topics.count(),
            "draft": topics.filter(status=ContentStatus.DRAFT).count(),
            "pending": topics.filter(status=ContentStatus.PENDING_APPROVAL).count(),
            "approved": topics.filter(status=ContentStatus.APPROVED).count(),
            "rejected": topics.filter(status=ContentStatus.REJECTED).count(),
        },
        "blog_posts": {
            "total": blog_posts.count(),
            "draft": blog_posts.filter(status=ContentStatus.DRAFT).count(),
            "pending": blog_posts.filter(status=ContentStatus.PENDING_APPROVAL).count(),
            "approved": blog_posts.filter(status=ContentStatus.APPROVED).count(),
            "published": blog_posts.filter(status=ContentStatus.PUBLISHED).count(),
        },
        "social_posts": {
            "total": social_posts.count(),
            "draft": social_posts.filter(status=ContentStatus.DRAFT).count(),
            "pending": social_posts.filter(status=ContentStatus.PENDING_APPROVAL).count(),
            "approved": social_posts.filter(status=ContentStatus.APPROVED).count(),
            "published": social_posts.filter(status=ContentStatus.PUBLISHED).count(),
            "by_platform": {
                platform.value: social_posts.filter(platform=platform).count() for platform in SocialPlatform
            },
        },
    }


def get_pending_approvals_count(*, company: "Company") -> dict:
    """Get count of items pending approval for a company."""
    return {
        "topics": Topic.objects.filter(company=company, status=ContentStatus.PENDING_APPROVAL).count(),
        "blog_posts": BlogPost.objects.filter(company=company, status=ContentStatus.PENDING_APPROVAL).count(),
        "social_posts": SocialPost.objects.filter(company=company, status=ContentStatus.PENDING_APPROVAL).count(),
    }


def get_all_pending_content_for_company(*, company: "Company") -> dict:
    """Get all pending content for approval dashboard."""
    return {
        "topics": get_pending_topics_for_company(company=company),
        "blog_posts": get_pending_blog_posts_for_company(company=company),
        "social_posts": get_pending_social_posts_for_company(company=company),
    }


# =============================================================================
# CONTENT TEMPLATE SELECTORS
# =============================================================================


def get_templates_for_company(
    *,
    company: "Company",
    template_type: str | None = None,
    include_defaults: bool = True,
) -> QuerySet[ContentTemplate]:
    """
    Get content templates available to a company.

    Returns default templates + company-specific templates.

    Args:
        company: Company to get templates for
        template_type: Optional filter by template type
        include_defaults: Whether to include default templates

    Returns:
        QuerySet of ContentTemplate
    """
    if include_defaults:
        # Default templates (no company) OR templates for this company
        qs = ContentTemplate.objects.filter(Q(is_default=True) | Q(company=company))
    else:
        # Only company-specific templates
        qs = ContentTemplate.objects.filter(company=company, is_default=False)

    if template_type:
        qs = qs.filter(template_type=template_type)

    return qs.order_by("-is_default", "template_type", "name")


def get_template_by_id(
    *,
    template_id: UUID,
    company: "Company",
) -> ContentTemplate:
    """
    Get a specific template by ID.

    Allows access to default templates or templates belonging to the company.

    Args:
        template_id: Template UUID
        company: Company making the request (for access control)

    Returns:
        ContentTemplate instance

    Raises:
        Http404: If template not found or not accessible
    """
    return get_object_or_404(
        ContentTemplate.objects.filter(Q(is_default=True) | Q(company=company)),
        id=template_id,
    )


def get_default_templates(
    *,
    template_type: str | None = None,
) -> QuerySet[ContentTemplate]:
    """
    Get all default (system) templates.

    Args:
        template_type: Optional filter by template type

    Returns:
        QuerySet of default ContentTemplate objects
    """
    qs = ContentTemplate.objects.filter(is_default=True)

    if template_type:
        qs = qs.filter(template_type=template_type)

    return qs.order_by("template_type", "name")
