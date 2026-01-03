"""
Unit tests for content services.
"""

from datetime import date

from django.utils import timezone

import pytest

from apps.content.models import BlogPost, ContentStatus, ContentVersion, SocialPlatform, SocialPost, Topic
from apps.content.services import (
    blog_post_approve,
    blog_post_create,
    blog_post_mark_published,
    blog_post_reject,
    blog_post_update,
    bulk_create_social_posts,
    bulk_create_topics,
    delete_blog_post,
    delete_social_post,
    delete_topic,
    get_version_by_id,
    restore_blog_post_version,
    restore_social_post_version,
    social_post_approve,
    social_post_create,
    social_post_mark_published,
    social_post_update,
    topic_approve,
    topic_create,
    topic_reject,
    topic_submit_for_approval,
    topic_update,
)
from apps.core.exceptions import SubscriptionLimitException
from tests.factories import (
    ActivePersonaFactory,
    ApprovedBlogPostFactory,
    ApprovedTopicFactory,
    BlogPostFactory,
    CompanyFactory,
    OrganizationFactory,
    PersonaFactory,
    ProOrganizationFactory,
    SocialPostFactory,
    TopicFactory,
    UserFactory,
)

# =============================================================================
# TOPIC TESTS
# =============================================================================


@pytest.mark.django_db
class TestTopicCreate:
    """Tests for topic_create service."""

    def test_creates_topic_successfully(self):
        """Test creating a topic."""
        company = CompanyFactory()
        persona = PersonaFactory(company=company)
        month = date(2025, 1, 1)

        topic = topic_create(
            company=company,
            persona=persona,
            title="Test Topic",
            month=month,
        )

        assert topic.title == "Test Topic"
        assert topic.company == company
        assert topic.persona == persona
        assert topic.month == month
        assert topic.status == ContentStatus.DRAFT

    def test_creates_topic_with_all_fields(self):
        """Test creating topic with all optional fields."""
        company = CompanyFactory()
        persona = PersonaFactory(company=company)

        topic = topic_create(
            company=company,
            persona=persona,
            title="Full Topic",
            month=date(2025, 2, 1),
            description="A detailed description",
            keywords=["keyword1", "keyword2"],
            week_number=2,
            is_ai_generated=True,
            generation_prompt="Generate a topic about...",
        )

        assert topic.description == "A detailed description"
        assert topic.keywords == ["keyword1", "keyword2"]
        assert topic.week_number == 2
        assert topic.is_ai_generated is True


@pytest.mark.django_db
class TestTopicUpdate:
    """Tests for topic_update service."""

    def test_updates_title(self):
        """Test updating topic title."""
        topic = TopicFactory(title="Old Title")

        updated = topic_update(topic=topic, title="New Title")

        assert updated.title == "New Title"

    def test_updates_multiple_fields(self):
        """Test updating multiple fields."""
        topic = TopicFactory()

        updated = topic_update(
            topic=topic,
            title="Updated Title",
            description="New description",
            keywords=["new", "keywords"],
        )

        assert updated.title == "Updated Title"
        assert updated.description == "New description"
        assert updated.keywords == ["new", "keywords"]


@pytest.mark.django_db
class TestTopicApprove:
    """Tests for topic_approve service."""

    def test_approves_topic(self):
        """Test approving a topic."""
        topic = TopicFactory(status=ContentStatus.PENDING_APPROVAL)
        user = UserFactory(role="supervisor")

        updated = topic_approve(topic=topic, approved_by=user)

        assert updated.status == ContentStatus.APPROVED
        assert updated.approved_by == user
        assert updated.approved_at is not None
        assert updated.rejection_reason == ""


@pytest.mark.django_db
class TestTopicReject:
    """Tests for topic_reject service."""

    def test_rejects_topic(self):
        """Test rejecting a topic."""
        topic = TopicFactory(status=ContentStatus.PENDING_APPROVAL)
        user = UserFactory(role="supervisor")

        updated = topic_reject(topic=topic, rejected_by=user, reason="Not relevant")

        assert updated.status == ContentStatus.REJECTED
        assert updated.rejected_by == user
        assert updated.rejected_at is not None
        assert updated.rejection_reason == "Not relevant"


@pytest.mark.django_db
class TestTopicSubmitForApproval:
    """Tests for topic_submit_for_approval service."""

    def test_submits_topic_for_approval(self):
        """Test submitting topic for approval."""
        topic = TopicFactory(status=ContentStatus.DRAFT)

        updated = topic_submit_for_approval(topic=topic)

        assert updated.status == ContentStatus.PENDING_APPROVAL


@pytest.mark.django_db
class TestBulkCreateTopics:
    """Tests for bulk_create_topics service."""

    def test_creates_multiple_topics(self):
        """Test bulk creating topics."""
        company = CompanyFactory()
        persona = PersonaFactory(company=company)

        topics_data = [
            {"persona": persona, "title": "Topic 1", "month": date(2025, 1, 1)},
            {"persona": persona, "title": "Topic 2", "month": date(2025, 1, 1)},
        ]

        topics = bulk_create_topics(company=company, topics_data=topics_data)

        assert len(topics) == 2
        assert all(t.status == ContentStatus.DRAFT for t in topics)


# =============================================================================
# BLOG POST TESTS
# =============================================================================


@pytest.mark.django_db
class TestBlogPostCreate:
    """Tests for blog_post_create service."""

    def test_creates_blog_post_successfully(self):
        """Test creating a blog post."""
        org = ProOrganizationFactory(posts_this_month=0)
        company = CompanyFactory(organization=org)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)

        blog_post = blog_post_create(
            company=company,
            topic=topic,
            persona=persona,
            title="Test Blog Post",
            content="# Test\n\nThis is the content.",
        )

        assert blog_post.title == "Test Blog Post"
        assert blog_post.company == company
        assert blog_post.topic == topic
        assert blog_post.persona == persona
        assert blog_post.status == ContentStatus.DRAFT

    def test_generates_unique_slug(self):
        """Test that unique slug is generated."""
        org = ProOrganizationFactory(posts_this_month=0)
        company = CompanyFactory(organization=org)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)

        post1 = blog_post_create(
            company=company,
            topic=topic,
            persona=persona,
            title="My Blog Post",
            content="Content 1",
        )
        post2 = blog_post_create(
            company=company,
            topic=topic,
            persona=persona,
            title="My Blog Post",
            content="Content 2",
        )

        assert post1.slug == "my-blog-post"
        assert post2.slug == "my-blog-post-1"

    def test_increments_post_count(self):
        """Test that organization post count is incremented."""
        org = ProOrganizationFactory(posts_this_month=5)
        company = CompanyFactory(organization=org)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)

        blog_post_create(
            company=company,
            topic=topic,
            persona=persona,
            title="Test",
            content="Content",
        )

        org.refresh_from_db()
        assert org.posts_this_month == 6

    def test_creates_initial_version(self):
        """Test that initial version is created."""
        org = ProOrganizationFactory(posts_this_month=0)
        company = CompanyFactory(organization=org)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)

        blog_post = blog_post_create(
            company=company,
            topic=topic,
            persona=persona,
            title="Test",
            content="Content",
        )

        versions = ContentVersion.objects.filter(
            content_type="blog_post",
            content_id=blog_post.id,
        )
        assert versions.count() == 1
        assert versions.first().is_ai_generated is True

    def test_raises_exception_when_post_limit_exceeded(self):
        """Test that creating post over limit raises exception."""
        org = OrganizationFactory(
            subscription_plan="basic",
            posts_this_month=20,  # Basic has 20 posts/month
        )
        company = CompanyFactory(organization=org)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)

        with pytest.raises(SubscriptionLimitException):
            blog_post_create(
                company=company,
                topic=topic,
                persona=persona,
                title="Over Limit",
                content="Content",
            )


@pytest.mark.django_db
class TestBlogPostUpdate:
    """Tests for blog_post_update service."""

    def test_updates_content(self):
        """Test updating blog post content."""
        blog_post = BlogPostFactory(content="Old content")

        updated = blog_post_update(blog_post=blog_post, content="New content")

        assert updated.content == "New content"

    def test_creates_version_when_edited_by_user(self):
        """Test that version is created when edited by user."""
        blog_post = BlogPostFactory()
        user = UserFactory(role="marketer")

        blog_post_update(
            blog_post=blog_post,
            content="Edited content",
            edited_by=user,
            edit_notes="Fixed typos",
        )

        versions = ContentVersion.objects.filter(
            content_type="blog_post",
            content_id=blog_post.id,
        )
        # Initial version + edit version
        assert versions.count() >= 1
        latest = versions.order_by("-version_number").first()
        assert latest.is_ai_generated is False
        assert latest.changed_by == user

    def test_sets_edited_by_marketer_flag(self):
        """Test that edited_by_marketer flag is set."""
        blog_post = BlogPostFactory(edited_by_marketer=False)
        user = UserFactory(role="marketer")

        updated = blog_post_update(
            blog_post=blog_post,
            content="Edited",
            edited_by=user,
        )

        assert updated.edited_by_marketer is True


@pytest.mark.django_db
class TestBlogPostApprove:
    """Tests for blog_post_approve service."""

    def test_approves_blog_post(self):
        """Test approving a blog post."""
        blog_post = BlogPostFactory(status=ContentStatus.PENDING_APPROVAL)
        user = UserFactory(role="supervisor")

        updated = blog_post_approve(blog_post=blog_post, approved_by=user)

        assert updated.status == ContentStatus.APPROVED
        assert updated.approved_by == user
        assert updated.approved_at is not None


@pytest.mark.django_db
class TestBlogPostReject:
    """Tests for blog_post_reject service."""

    def test_rejects_blog_post(self):
        """Test rejecting a blog post."""
        blog_post = BlogPostFactory(status=ContentStatus.PENDING_APPROVAL)
        user = UserFactory(role="supervisor")

        updated = blog_post_reject(blog_post=blog_post, rejected_by=user, reason="Needs revision")

        assert updated.status == ContentStatus.REJECTED
        assert updated.rejected_by == user
        assert updated.rejection_reason == "Needs revision"


@pytest.mark.django_db
class TestBlogPostMarkPublished:
    """Tests for blog_post_mark_published service."""

    def test_marks_as_published(self):
        """Test marking blog post as published."""
        blog_post = ApprovedBlogPostFactory()

        updated = blog_post_mark_published(
            blog_post=blog_post,
            published_url="https://example.com/blog/test",
        )

        assert updated.status == ContentStatus.PUBLISHED
        assert updated.published_at is not None
        assert updated.published_url == "https://example.com/blog/test"


# =============================================================================
# SOCIAL POST TESTS
# =============================================================================


@pytest.mark.django_db
class TestSocialPostCreate:
    """Tests for social_post_create service."""

    def test_creates_social_post_successfully(self):
        """Test creating a social post."""
        company = CompanyFactory()
        blog_post = ApprovedBlogPostFactory(company=company)

        social_post = social_post_create(
            company=company,
            blog_post=blog_post,
            platform=SocialPlatform.FACEBOOK,
            content="Check out our latest blog post!",
        )

        assert social_post.company == company
        assert social_post.blog_post == blog_post
        assert social_post.platform == SocialPlatform.FACEBOOK
        assert social_post.status == ContentStatus.DRAFT

    def test_creates_with_all_fields(self):
        """Test creating social post with all fields."""
        company = CompanyFactory()
        blog_post = ApprovedBlogPostFactory(company=company)
        scheduled = timezone.now() + timezone.timedelta(days=1)

        social_post = social_post_create(
            company=company,
            blog_post=blog_post,
            platform=SocialPlatform.INSTAGRAM,
            content="New post!",
            hashtags=["marketing", "socialmedia"],
            call_to_action="Learn more!",
            scheduled_at=scheduled,
        )

        assert social_post.hashtags == ["marketing", "socialmedia"]
        assert social_post.call_to_action == "Learn more!"
        assert social_post.scheduled_at is not None


@pytest.mark.django_db
class TestSocialPostUpdate:
    """Tests for social_post_update service."""

    def test_updates_content(self):
        """Test updating social post content."""
        social_post = SocialPostFactory(content="Old content")

        updated = social_post_update(social_post=social_post, content="New content")

        assert updated.content == "New content"

    def test_updates_hashtags(self):
        """Test updating hashtags."""
        social_post = SocialPostFactory(hashtags=["old"])

        updated = social_post_update(social_post=social_post, hashtags=["new", "tags"])

        assert updated.hashtags == ["new", "tags"]


@pytest.mark.django_db
class TestSocialPostApprove:
    """Tests for social_post_approve service."""

    def test_approves_social_post(self):
        """Test approving a social post."""
        social_post = SocialPostFactory(status=ContentStatus.PENDING_APPROVAL)
        user = UserFactory(role="supervisor")

        updated = social_post_approve(social_post=social_post, approved_by=user)

        assert updated.status == ContentStatus.APPROVED
        assert updated.approved_by == user


@pytest.mark.django_db
class TestSocialPostMarkPublished:
    """Tests for social_post_mark_published service."""

    def test_marks_as_published(self):
        """Test marking social post as published."""
        social_post = SocialPostFactory(status=ContentStatus.APPROVED)

        updated = social_post_mark_published(
            social_post=social_post,
            published_url="https://facebook.com/post/123",
            external_post_id="fb_123",
        )

        assert updated.status == ContentStatus.PUBLISHED
        assert updated.published_url == "https://facebook.com/post/123"
        assert updated.external_post_id == "fb_123"


@pytest.mark.django_db
class TestBulkCreateSocialPosts:
    """Tests for bulk_create_social_posts service."""

    def test_creates_multiple_social_posts(self):
        """Test bulk creating social posts."""
        company = CompanyFactory()
        blog_post = ApprovedBlogPostFactory(company=company)

        posts_data = [
            {"platform": SocialPlatform.FACEBOOK, "content": "FB post"},
            {"platform": SocialPlatform.INSTAGRAM, "content": "IG post"},
            {"platform": SocialPlatform.LINKEDIN, "content": "LI post"},
        ]

        posts = bulk_create_social_posts(
            company=company,
            blog_post=blog_post,
            posts_data=posts_data,
        )

        assert len(posts) == 3
        platforms = [p.platform for p in posts]
        assert SocialPlatform.FACEBOOK in platforms
        assert SocialPlatform.INSTAGRAM in platforms
        assert SocialPlatform.LINKEDIN in platforms


# =============================================================================
# DELETE TESTS
# =============================================================================


@pytest.mark.django_db
class TestDeleteContent:
    """Tests for delete services."""

    def test_delete_topic(self):
        """Test deleting a topic."""
        topic = TopicFactory()
        topic_id = topic.id

        delete_topic(topic=topic)

        assert not Topic.objects.filter(id=topic_id).exists()

    def test_delete_blog_post(self):
        """Test deleting a blog post."""
        blog_post = BlogPostFactory()
        blog_post_id = blog_post.id

        delete_blog_post(blog_post=blog_post)

        assert not BlogPost.objects.filter(id=blog_post_id).exists()

    def test_delete_social_post(self):
        """Test deleting a social post."""
        social_post = SocialPostFactory()
        social_post_id = social_post.id

        delete_social_post(social_post=social_post)

        assert not SocialPost.objects.filter(id=social_post_id).exists()


# =============================================================================
# VERSION RESTORE TESTS
# =============================================================================


@pytest.mark.django_db
class TestRestoreBlogPostVersion:
    """Tests for restore_blog_post_version service."""

    def test_restores_blog_post_to_previous_version(self):
        """Test restoring a blog post to a previous version."""
        blog_post = BlogPostFactory(
            title="Current Title",
            content="Current content",
            excerpt="Current excerpt",
        )
        user = UserFactory(role="marketer")

        # Create a version to restore to
        old_version = ContentVersion.objects.create(
            content_type="blog_post",
            content_id=blog_post.id,
            version_number=1,
            content_snapshot={
                "title": "Old Title",
                "content": "Old content",
                "excerpt": "Old excerpt",
            },
            change_reason="Initial version",
            is_ai_generated=True,
        )

        restored = restore_blog_post_version(
            blog_post=blog_post,
            version=old_version,
            restored_by=user,
        )

        assert restored.title == "Old Title"
        assert restored.content == "Old content"
        assert restored.excerpt == "Old excerpt"
        assert restored.edited_by_marketer is True
        assert "Restored to version 1" in restored.edit_notes

    def test_creates_new_version_after_restore(self):
        """Test that restoring creates a new version."""
        blog_post = BlogPostFactory()
        user = UserFactory(role="marketer")

        old_version = ContentVersion.objects.create(
            content_type="blog_post",
            content_id=blog_post.id,
            version_number=1,
            content_snapshot={
                "title": "Old Title",
                "content": "Old content",
                "excerpt": "Old excerpt",
            },
            change_reason="Initial",
            is_ai_generated=True,
        )

        restore_blog_post_version(
            blog_post=blog_post,
            version=old_version,
            restored_by=user,
        )

        versions = ContentVersion.objects.filter(
            content_type="blog_post",
            content_id=blog_post.id,
        ).order_by("-version_number")

        latest = versions.first()
        assert "Restored to version 1" in latest.change_reason
        assert latest.is_ai_generated is False
        assert latest.changed_by == user


@pytest.mark.django_db
class TestRestoreSocialPostVersion:
    """Tests for restore_social_post_version service."""

    def test_restores_social_post_to_previous_version(self):
        """Test restoring a social post to a previous version."""
        social_post = SocialPostFactory(
            content="Current content",
            hashtags=["current"],
        )
        user = UserFactory(role="marketer")

        old_version = ContentVersion.objects.create(
            content_type="social_post",
            content_id=social_post.id,
            version_number=1,
            content_snapshot={
                "content": "Old content",
                "hashtags": ["old", "tags"],
            },
            change_reason="Initial version",
            is_ai_generated=True,
        )

        restored = restore_social_post_version(
            social_post=social_post,
            version=old_version,
            restored_by=user,
        )

        assert restored.content == "Old content"
        assert restored.hashtags == ["old", "tags"]
        assert restored.edited_by_marketer is True


@pytest.mark.django_db
class TestGetVersionById:
    """Tests for get_version_by_id service."""

    def test_gets_version_by_id(self):
        """Test getting a version by ID."""
        blog_post = BlogPostFactory()

        version = ContentVersion.objects.create(
            content_type="blog_post",
            content_id=blog_post.id,
            version_number=1,
            content_snapshot={"title": "Test"},
            change_reason="Test",
            is_ai_generated=True,
        )

        result = get_version_by_id(
            content_type="blog_post",
            content_id=blog_post.id,
            version_id=version.id,
        )

        assert result == version

    def test_returns_none_for_nonexistent_version(self):
        """Test that None is returned for nonexistent version."""
        import uuid

        result = get_version_by_id(
            content_type="blog_post",
            content_id=uuid.uuid4(),
            version_id=uuid.uuid4(),
        )

        assert result is None

    def test_returns_none_for_wrong_content_type(self):
        """Test that None is returned for wrong content type."""
        blog_post = BlogPostFactory()

        version = ContentVersion.objects.create(
            content_type="blog_post",
            content_id=blog_post.id,
            version_number=1,
            content_snapshot={"title": "Test"},
            change_reason="Test",
            is_ai_generated=True,
        )

        result = get_version_by_id(
            content_type="social_post",  # Wrong type
            content_id=blog_post.id,
            version_id=version.id,
        )

        assert result is None
