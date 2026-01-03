"""
Content services for PostHub.

Business logic for content management.
Note: AI generation tasks should use Celery - not done in this phase.
"""

from datetime import date
from typing import TYPE_CHECKING, Optional

from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify

from apps.core.exceptions import SubscriptionLimitException

from .models import BlogPost, ContentStatus, ContentTemplate, ContentVersion, SocialPost, Topic

if TYPE_CHECKING:
    from apps.companies.models import Company
    from apps.personas.models import Persona
    from apps.users.models import User


# =============================================================================
# TOPIC SERVICES
# =============================================================================


def topic_create(
    *,
    company: "Company",
    persona: "Persona",
    title: str,
    month: date,
    description: str = "",
    keywords: list[str] | None = None,
    week_number: int | None = None,
    is_ai_generated: bool = True,
    generation_prompt: str = "",
) -> Topic:
    """
    Create a new topic.

    Args:
        company: Company this topic belongs to
        persona: Persona who will write content for this topic
        title: Topic title
        month: Month this topic is for (first day of month)
        description: Topic description
        keywords: SEO keywords
        week_number: Week number within month
        is_ai_generated: Whether topic was AI-generated
        generation_prompt: Prompt used to generate topic

    Returns:
        Created Topic instance
    """
    return Topic.objects.create(
        company=company,
        persona=persona,
        title=title,
        month=month,
        description=description,
        keywords=keywords or [],
        week_number=week_number,
        is_ai_generated=is_ai_generated,
        generation_prompt=generation_prompt,
        status=ContentStatus.DRAFT,
    )


def topic_update(
    *,
    topic: Topic,
    title: str | None = None,
    description: str | None = None,
    keywords: list[str] | None = None,
    week_number: int | None = None,
) -> Topic:
    """Update topic details."""
    update_fields = []

    if title is not None:
        topic.title = title
        update_fields.append("title")

    if description is not None:
        topic.description = description
        update_fields.append("description")

    if keywords is not None:
        topic.keywords = keywords
        update_fields.append("keywords")

    if week_number is not None:
        topic.week_number = week_number
        update_fields.append("week_number")

    if update_fields:
        topic.save(update_fields=update_fields)

    return topic


def topic_approve(
    *,
    topic: Topic,
    approved_by: "User",
) -> Topic:
    """
    Approve a topic.

    After approval, the topic can be used to generate blog posts.
    """
    topic.status = ContentStatus.APPROVED
    topic.approved_at = timezone.now()
    topic.approved_by = approved_by
    topic.rejection_reason = ""
    topic.rejected_at = None
    topic.rejected_by = None
    topic.save(update_fields=["status", "approved_at", "approved_by", "rejection_reason", "rejected_at", "rejected_by"])
    return topic


def topic_reject(
    *,
    topic: Topic,
    rejected_by: "User",
    reason: str = "",
) -> Topic:
    """Reject a topic."""
    topic.status = ContentStatus.REJECTED
    topic.rejected_at = timezone.now()
    topic.rejected_by = rejected_by
    topic.rejection_reason = reason
    topic.save(update_fields=["status", "rejected_at", "rejected_by", "rejection_reason"])
    return topic


def topic_submit_for_approval(*, topic: Topic) -> Topic:
    """Submit topic for approval."""
    topic.status = ContentStatus.PENDING_APPROVAL
    topic.save(update_fields=["status"])
    return topic


def bulk_create_topics(
    *,
    company: "Company",
    topics_data: list[dict],
) -> list[Topic]:
    """
    Bulk create topics (used during AI generation).

    Args:
        company: Company for the topics
        topics_data: List of topic data dicts with persona, title, etc.

    Returns:
        List of created Topic instances
    """
    topics = []
    with transaction.atomic():
        for data in topics_data:
            topic = Topic.objects.create(company=company, status=ContentStatus.DRAFT, **data)
            topics.append(topic)
    return topics


# =============================================================================
# BLOG POST SERVICES
# =============================================================================


def blog_post_create(
    *,
    company: "Company",
    topic: Topic,
    persona: "Persona",
    title: str,
    content: str,
    excerpt: str = "",
    meta_title: str = "",
    meta_description: str = "",
    keywords: list[str] | None = None,
    generation_time_seconds: float | None = None,
    generation_model: str = "",
    generation_tokens: int | None = None,
) -> BlogPost:
    """
    Create a new blog post.

    Args:
        company: Company this post belongs to
        topic: Topic this post is based on
        persona: Persona who "wrote" this post
        title: Post title
        content: Post content (markdown)
        excerpt: Short summary
        meta_title: SEO title
        meta_description: SEO description
        keywords: SEO keywords
        generation_time_seconds: Time taken to generate
        generation_model: AI model used
        generation_tokens: Tokens used in generation

    Returns:
        Created BlogPost instance
    """
    # Check organization post limit
    org = company.organization
    if not org.can_generate_content():
        max_posts = org.max_posts_per_month
        raise SubscriptionLimitException(
            message=f"Monthly post limit reached ({max_posts}). " f"Upgrade your plan for more posts."
        )

    # Generate slug
    base_slug = slugify(title)
    slug = base_slug
    counter = 1
    while BlogPost.objects.filter(company=company, slug=slug).exists():
        slug = f"{base_slug}-{counter}"
        counter += 1

    blog_post = BlogPost.objects.create(
        company=company,
        topic=topic,
        persona=persona,
        title=title,
        content=content,
        excerpt=excerpt,
        meta_title=meta_title or title[:60],
        meta_description=meta_description or excerpt[:160],
        slug=slug,
        keywords=keywords or [],
        generation_time_seconds=generation_time_seconds,
        generation_model=generation_model,
        generation_tokens=generation_tokens,
        status=ContentStatus.DRAFT,
    )

    # Increment post count
    org.increment_post_count()

    # Create initial version
    _create_content_version(
        content_type="blog_post",
        content_id=blog_post.id,
        content_snapshot={
            "title": title,
            "content": content,
            "excerpt": excerpt,
        },
        changed_by=None,
        change_reason="Initial AI generation",
        is_ai_generated=True,
    )

    return blog_post


def blog_post_update(
    *,
    blog_post: BlogPost,
    title: str | None = None,
    content: str | None = None,
    excerpt: str | None = None,
    meta_title: str | None = None,
    meta_description: str | None = None,
    keywords: list[str] | None = None,
    edited_by: Optional["User"] = None,
    edit_notes: str = "",
) -> BlogPost:
    """Update blog post details."""
    update_fields = []

    if title is not None:
        blog_post.title = title
        update_fields.append("title")

    if content is not None:
        blog_post.content = content
        update_fields.append("content")

    if excerpt is not None:
        blog_post.excerpt = excerpt
        update_fields.append("excerpt")

    if meta_title is not None:
        blog_post.meta_title = meta_title
        update_fields.append("meta_title")

    if meta_description is not None:
        blog_post.meta_description = meta_description
        update_fields.append("meta_description")

    if keywords is not None:
        blog_post.keywords = keywords
        update_fields.append("keywords")

    if edited_by:
        blog_post.edited_by_marketer = True
        blog_post.edit_notes = edit_notes
        update_fields.extend(["edited_by_marketer", "edit_notes"])

    if update_fields:
        blog_post.save(update_fields=update_fields)

        # Create version
        if edited_by:
            _create_content_version(
                content_type="blog_post",
                content_id=blog_post.id,
                content_snapshot={
                    "title": blog_post.title,
                    "content": blog_post.content,
                    "excerpt": blog_post.excerpt,
                },
                changed_by=edited_by,
                change_reason=edit_notes,
                is_ai_generated=False,
            )

    return blog_post


def blog_post_approve(
    *,
    blog_post: BlogPost,
    approved_by: "User",
) -> BlogPost:
    """Approve a blog post."""
    blog_post.status = ContentStatus.APPROVED
    blog_post.approved_at = timezone.now()
    blog_post.approved_by = approved_by
    blog_post.rejection_reason = ""
    blog_post.rejected_at = None
    blog_post.rejected_by = None
    blog_post.save(
        update_fields=["status", "approved_at", "approved_by", "rejection_reason", "rejected_at", "rejected_by"]
    )
    return blog_post


def blog_post_reject(
    *,
    blog_post: BlogPost,
    rejected_by: "User",
    reason: str = "",
) -> BlogPost:
    """Reject a blog post."""
    blog_post.status = ContentStatus.REJECTED
    blog_post.rejected_at = timezone.now()
    blog_post.rejected_by = rejected_by
    blog_post.rejection_reason = reason
    blog_post.save(update_fields=["status", "rejected_at", "rejected_by", "rejection_reason"])
    return blog_post


def blog_post_submit_for_approval(*, blog_post: BlogPost) -> BlogPost:
    """Submit blog post for approval."""
    blog_post.status = ContentStatus.PENDING_APPROVAL
    blog_post.save(update_fields=["status"])
    return blog_post


def blog_post_mark_published(
    *,
    blog_post: BlogPost,
    published_url: str = "",
) -> BlogPost:
    """Mark blog post as published."""
    blog_post.status = ContentStatus.PUBLISHED
    blog_post.published_at = timezone.now()
    blog_post.published_url = published_url
    blog_post.save(update_fields=["status", "published_at", "published_url"])
    return blog_post


# =============================================================================
# SOCIAL POST SERVICES
# =============================================================================


def social_post_create(
    *,
    company: "Company",
    blog_post: BlogPost,
    platform: str,
    content: str,
    hashtags: list[str] | None = None,
    call_to_action: str = "",
    scheduled_at=None,
    generation_time_seconds: float | None = None,
    generation_model: str = "",
) -> SocialPost:
    """
    Create a new social post.

    Args:
        company: Company this post belongs to
        blog_post: Blog post this is derived from
        platform: Social platform
        content: Post content
        hashtags: List of hashtags
        call_to_action: CTA text
        scheduled_at: When to publish
        generation_time_seconds: Generation time
        generation_model: AI model used

    Returns:
        Created SocialPost instance
    """
    social_post = SocialPost.objects.create(
        company=company,
        blog_post=blog_post,
        platform=platform,
        content=content,
        hashtags=hashtags or [],
        call_to_action=call_to_action,
        scheduled_at=scheduled_at,
        generation_time_seconds=generation_time_seconds,
        generation_model=generation_model,
        status=ContentStatus.DRAFT,
    )

    # Create initial version
    _create_content_version(
        content_type="social_post",
        content_id=social_post.id,
        content_snapshot={
            "platform": platform,
            "content": content,
            "hashtags": hashtags or [],
        },
        changed_by=None,
        change_reason="Initial AI generation",
        is_ai_generated=True,
    )

    return social_post


def social_post_update(
    *,
    social_post: SocialPost,
    content: str | None = None,
    hashtags: list[str] | None = None,
    call_to_action: str | None = None,
    scheduled_at=None,
    edited_by: Optional["User"] = None,
    edit_notes: str = "",
) -> SocialPost:
    """Update social post details."""
    update_fields = []

    if content is not None:
        social_post.content = content
        update_fields.append("content")

    if hashtags is not None:
        social_post.hashtags = hashtags
        update_fields.append("hashtags")

    if call_to_action is not None:
        social_post.call_to_action = call_to_action
        update_fields.append("call_to_action")

    if scheduled_at is not None:
        social_post.scheduled_at = scheduled_at
        update_fields.append("scheduled_at")

    if edited_by:
        social_post.edited_by_marketer = True
        social_post.edit_notes = edit_notes
        update_fields.extend(["edited_by_marketer", "edit_notes"])

    if update_fields:
        social_post.save(update_fields=update_fields)

        if edited_by:
            _create_content_version(
                content_type="social_post",
                content_id=social_post.id,
                content_snapshot={
                    "content": social_post.content,
                    "hashtags": social_post.hashtags,
                },
                changed_by=edited_by,
                change_reason=edit_notes,
                is_ai_generated=False,
            )

    return social_post


def social_post_approve(
    *,
    social_post: SocialPost,
    approved_by: "User",
) -> SocialPost:
    """Approve a social post."""
    social_post.status = ContentStatus.APPROVED
    social_post.approved_at = timezone.now()
    social_post.approved_by = approved_by
    social_post.rejection_reason = ""
    social_post.rejected_at = None
    social_post.rejected_by = None
    social_post.save(
        update_fields=["status", "approved_at", "approved_by", "rejection_reason", "rejected_at", "rejected_by"]
    )
    return social_post


def social_post_reject(
    *,
    social_post: SocialPost,
    rejected_by: "User",
    reason: str = "",
) -> SocialPost:
    """Reject a social post."""
    social_post.status = ContentStatus.REJECTED
    social_post.rejected_at = timezone.now()
    social_post.rejected_by = rejected_by
    social_post.rejection_reason = reason
    social_post.save(update_fields=["status", "rejected_at", "rejected_by", "rejection_reason"])
    return social_post


def social_post_submit_for_approval(*, social_post: SocialPost) -> SocialPost:
    """Submit social post for approval."""
    social_post.status = ContentStatus.PENDING_APPROVAL
    social_post.save(update_fields=["status"])
    return social_post


def social_post_mark_published(
    *,
    social_post: SocialPost,
    published_url: str = "",
    external_post_id: str = "",
) -> SocialPost:
    """Mark social post as published."""
    social_post.status = ContentStatus.PUBLISHED
    social_post.published_at = timezone.now()
    social_post.published_url = published_url
    social_post.external_post_id = external_post_id
    social_post.save(update_fields=["status", "published_at", "published_url", "external_post_id"])
    return social_post


def bulk_create_social_posts(
    *,
    company: "Company",
    blog_post: BlogPost,
    posts_data: list[dict],
) -> list[SocialPost]:
    """
    Bulk create social posts for a blog post.

    Args:
        company: Company for the posts
        blog_post: Blog post to derive from
        posts_data: List of post data dicts

    Returns:
        List of created SocialPost instances
    """
    posts = []
    with transaction.atomic():
        for data in posts_data:
            post = SocialPost.objects.create(company=company, blog_post=blog_post, status=ContentStatus.DRAFT, **data)
            posts.append(post)
    return posts


# =============================================================================
# HELPER FUNCTIONS
# =============================================================================


def _create_content_version(
    *,
    content_type: str,
    content_id,
    content_snapshot: dict,
    changed_by: Optional["User"],
    change_reason: str,
    is_ai_generated: bool,
) -> ContentVersion:
    """Create a version record for content."""
    # Get next version number
    last_version = (
        ContentVersion.objects.filter(content_type=content_type, content_id=content_id)
        .order_by("-version_number")
        .first()
    )

    version_number = 1 if not last_version else last_version.version_number + 1

    return ContentVersion.objects.create(
        content_type=content_type,
        content_id=content_id,
        version_number=version_number,
        content_snapshot=content_snapshot,
        changed_by=changed_by,
        change_reason=change_reason,
        is_ai_generated=is_ai_generated,
    )


def delete_topic(*, topic: Topic) -> None:
    """Delete a topic and cascade to related content."""
    topic.delete()


def delete_blog_post(*, blog_post: BlogPost) -> None:
    """Delete a blog post and cascade to related content."""
    blog_post.delete()


def delete_social_post(*, social_post: SocialPost) -> None:
    """Delete a social post."""
    social_post.delete()


# =============================================================================
# VERSION RESTORE SERVICES
# =============================================================================


def restore_blog_post_version(
    *,
    blog_post: BlogPost,
    version: ContentVersion,
    restored_by: "User",
) -> BlogPost:
    """
    Restore a blog post to a previous version.

    Args:
        blog_post: The blog post to restore
        version: The version to restore to
        restored_by: User performing the restore

    Returns:
        Updated BlogPost instance
    """
    snapshot = version.content_snapshot

    # Update blog post fields from snapshot
    if "title" in snapshot:
        blog_post.title = snapshot["title"]
    if "content" in snapshot:
        blog_post.content = snapshot["content"]
    if "excerpt" in snapshot:
        blog_post.excerpt = snapshot["excerpt"]

    blog_post.edited_by_marketer = True
    blog_post.edit_notes = f"Restored to version {version.version_number}"
    blog_post.save(update_fields=["title", "content", "excerpt", "edited_by_marketer", "edit_notes"])

    # Create new version for restore action
    _create_content_version(
        content_type="blog_post",
        content_id=blog_post.id,
        content_snapshot={
            "title": blog_post.title,
            "content": blog_post.content,
            "excerpt": blog_post.excerpt,
        },
        changed_by=restored_by,
        change_reason=f"Restored to version {version.version_number}",
        is_ai_generated=False,
    )

    return blog_post


def restore_social_post_version(
    *,
    social_post: SocialPost,
    version: ContentVersion,
    restored_by: "User",
) -> SocialPost:
    """
    Restore a social post to a previous version.

    Args:
        social_post: The social post to restore
        version: The version to restore to
        restored_by: User performing the restore

    Returns:
        Updated SocialPost instance
    """
    snapshot = version.content_snapshot

    # Update social post fields from snapshot
    if "content" in snapshot:
        social_post.content = snapshot["content"]
    if "hashtags" in snapshot:
        social_post.hashtags = snapshot["hashtags"]

    social_post.edited_by_marketer = True
    social_post.edit_notes = f"Restored to version {version.version_number}"
    social_post.save(update_fields=["content", "hashtags", "edited_by_marketer", "edit_notes"])

    # Create new version for restore action
    _create_content_version(
        content_type="social_post",
        content_id=social_post.id,
        content_snapshot={
            "content": social_post.content,
            "hashtags": social_post.hashtags,
        },
        changed_by=restored_by,
        change_reason=f"Restored to version {version.version_number}",
        is_ai_generated=False,
    )

    return social_post


def get_version_by_id(
    *,
    content_type: str,
    content_id,
    version_id,
) -> ContentVersion | None:
    """Get a specific version by ID with validation."""
    try:
        return ContentVersion.objects.get(id=version_id, content_type=content_type, content_id=content_id)
    except ContentVersion.DoesNotExist:
        return None


# =============================================================================
# CONTENT TEMPLATE SERVICES
# =============================================================================


def content_template_create(
    *,
    company: "Company",
    name: str,
    template_type: str,
    description: str = "",
    structure: dict | None = None,
    tone_guidance: str = "",
) -> ContentTemplate:
    """
    Create a new custom content template for a company.

    Args:
        company: Company this template belongs to
        name: Template name
        template_type: Type of content template
        description: Optional description
        structure: Template structure with sections and placeholders
        tone_guidance: Tone instructions for AI

    Returns:
        Created ContentTemplate instance
    """
    return ContentTemplate.objects.create(
        company=company,
        name=name,
        template_type=template_type,
        description=description,
        structure=structure or {"sections": [], "placeholders": {}},
        tone_guidance=tone_guidance,
        is_default=False,  # Custom templates are never default
    )


def content_template_update(
    *,
    template: ContentTemplate,
    name: str | None = None,
    template_type: str | None = None,
    description: str | None = None,
    structure: dict | None = None,
    tone_guidance: str | None = None,
) -> ContentTemplate:
    """
    Update a custom content template.

    Args:
        template: Template to update
        name: Optional new name
        template_type: Optional new type
        description: Optional new description
        structure: Optional new structure
        tone_guidance: Optional new tone guidance

    Returns:
        Updated ContentTemplate instance

    Raises:
        PermissionError: If template is a default template
    """
    if template.is_default:
        raise PermissionError("Default templates cannot be modified")

    update_fields = []

    if name is not None:
        template.name = name
        update_fields.append("name")

    if template_type is not None:
        template.template_type = template_type
        update_fields.append("template_type")

    if description is not None:
        template.description = description
        update_fields.append("description")

    if structure is not None:
        template.structure = structure
        update_fields.append("structure")

    if tone_guidance is not None:
        template.tone_guidance = tone_guidance
        update_fields.append("tone_guidance")

    if update_fields:
        template.save(update_fields=update_fields)

    return template


def content_template_delete(*, template: ContentTemplate) -> None:
    """
    Delete a custom content template.

    Args:
        template: Template to delete

    Raises:
        PermissionError: If template is a default template
    """
    if template.is_default:
        raise PermissionError("Default templates cannot be deleted")

    template.delete()


def content_template_increment_usage(*, template: ContentTemplate) -> ContentTemplate:
    """
    Increment the usage count for a template.

    Called when template is used for content generation.

    Args:
        template: Template that was used

    Returns:
        Updated ContentTemplate instance
    """
    template.usage_count += 1
    template.save(update_fields=["usage_count"])
    return template
