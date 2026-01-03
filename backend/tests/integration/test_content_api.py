"""
Integration tests for Content API endpoints.

Tests cover Topic, BlogPost, and SocialPost ViewSets including
CRUD operations, approval workflow, and publishing.
"""

from django.utils import timezone

from rest_framework import status

import pytest

from apps.content.models import BlogPost, ContentStatus, SocialPlatform, SocialPost, Topic
from tests.factories import (
    ActivePersonaFactory,
    ApprovedBlogPostFactory,
    ApprovedTopicFactory,
    BlogPostFactory,
    CompanyFactory,
    ProOrganizationFactory,
    SocialPostFactory,
    TopicFactory,
)

# =============================================================================
# TOPIC API TESTS
# =============================================================================


@pytest.mark.django_db
@pytest.mark.integration
class TestTopicListAPI:
    """Tests for GET /api/v1/content/topics/"""

    def test_list_topics_for_company(self, authenticated_client, supervisor_user):
        """Test listing topics for a company."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic1 = TopicFactory(company=company, persona=persona, title="Topic 1")
        topic2 = TopicFactory(company=company, persona=persona, title="Topic 2")
        other_topic = TopicFactory()

        response = authenticated_client.get(f"/api/v1/content/topics/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["status"] == "success"
        topic_ids = [t["id"] for t in response.data["data"]]
        assert str(topic1.id) in topic_ids
        assert str(topic2.id) in topic_ids
        assert str(other_topic.id) not in topic_ids

    def test_list_topics_requires_company_id(self, authenticated_client):
        """Test that companyId is required."""
        response = authenticated_client.get("/api/v1/content/topics/")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert response.data["code"] == "MISSING_COMPANY"

    def test_filter_topics_by_status(self, authenticated_client, supervisor_user):
        """Test filtering topics by status."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        draft = TopicFactory(company=company, persona=persona, status=ContentStatus.DRAFT)
        approved = ApprovedTopicFactory(company=company, persona=persona)

        response = authenticated_client.get(f"/api/v1/content/topics/?companyId={company.id}&status=approved")

        assert response.status_code == status.HTTP_200_OK
        topic_ids = [t["id"] for t in response.data["data"]]
        assert str(approved.id) in topic_ids
        assert str(draft.id) not in topic_ids

    def test_filter_topics_by_persona(self, authenticated_client, supervisor_user):
        """Test filtering topics by persona."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona1 = ActivePersonaFactory(company=company)
        persona2 = ActivePersonaFactory(company=company)
        topic1 = TopicFactory(company=company, persona=persona1)
        topic2 = TopicFactory(company=company, persona=persona2)

        response = authenticated_client.get(f"/api/v1/content/topics/?companyId={company.id}&personaId={persona1.id}")

        assert response.status_code == status.HTTP_200_OK
        topic_ids = [t["id"] for t in response.data["data"]]
        assert str(topic1.id) in topic_ids
        assert str(topic2.id) not in topic_ids


@pytest.mark.django_db
@pytest.mark.integration
class TestTopicDetailAPI:
    """Tests for GET /api/v1/content/topics/{id}/"""

    def test_get_topic_detail(self, authenticated_client, supervisor_user):
        """Test getting topic details."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(
            company=company,
            persona=persona,
            title="Test Topic",
            description="Test description",
        )

        response = authenticated_client.get(f"/api/v1/content/topics/{topic.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["title"] == "Test Topic"
        assert response.data["data"]["description"] == "Test description"

    def test_cannot_get_topic_from_other_company(self, authenticated_client, supervisor_user):
        """Test cannot access topic from unowned company."""
        company = CompanyFactory(organization=supervisor_user.organization)
        other_topic = TopicFactory()

        response = authenticated_client.get(f"/api/v1/content/topics/{other_topic.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
@pytest.mark.integration
class TestTopicCreateAPI:
    """Tests for POST /api/v1/content/topics/"""

    def test_create_topic(self, authenticated_client, supervisor_user):
        """Test creating a topic."""
        org = ProOrganizationFactory()
        supervisor_user.organization = org
        supervisor_user.save()
        company = CompanyFactory(organization=org)
        persona = ActivePersonaFactory(company=company)

        response = authenticated_client.post(
            f"/api/v1/content/topics/?companyId={company.id}",
            {
                "personaId": str(persona.id),
                "title": "New Topic",
                "description": "Topic description",
                "keywords": ["marketing", "social"],
                "month": "2025-01-01",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["data"]["title"] == "New Topic"
        assert response.data["data"]["status"] == "draft"


@pytest.mark.django_db
@pytest.mark.integration
class TestTopicUpdateAPI:
    """Tests for PATCH /api/v1/content/topics/{id}/"""

    def test_update_topic(self, authenticated_client, supervisor_user):
        """Test updating a topic."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(company=company, persona=persona, title="Old Title")

        response = authenticated_client.patch(
            f"/api/v1/content/topics/{topic.id}/?companyId={company.id}",
            {"title": "New Title", "keywords": ["updated", "keywords"]},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["title"] == "New Title"


@pytest.mark.django_db
@pytest.mark.integration
class TestTopicDeleteAPI:
    """Tests for DELETE /api/v1/content/topics/{id}/"""

    def test_delete_topic(self, authenticated_client, supervisor_user):
        """Test deleting a topic."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(company=company, persona=persona)

        response = authenticated_client.delete(f"/api/v1/content/topics/{topic.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not Topic.objects.filter(id=topic.id).exists()


@pytest.mark.django_db
@pytest.mark.integration
class TestTopicApprovalAPI:
    """Tests for topic approval workflow endpoints."""

    def test_submit_topic_for_approval(self, authenticated_client, supervisor_user):
        """Test submitting a topic for approval."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(company=company, persona=persona, status=ContentStatus.DRAFT)

        response = authenticated_client.post(
            f"/api/v1/content/topics/{topic.id}/submit-for-approval/?companyId={company.id}"
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "pending_approval"

    def test_approve_topic(self, authenticated_client, supervisor_user):
        """Test approving a topic."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(company=company, persona=persona, status=ContentStatus.PENDING_APPROVAL)

        response = authenticated_client.post(f"/api/v1/content/topics/{topic.id}/approve/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "approved"

    def test_reject_topic(self, authenticated_client, supervisor_user):
        """Test rejecting a topic."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(company=company, persona=persona, status=ContentStatus.PENDING_APPROVAL)

        response = authenticated_client.post(
            f"/api/v1/content/topics/{topic.id}/reject/?companyId={company.id}",
            {"reason": "Not aligned with brand"},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "rejected"

    def test_get_pending_topics(self, authenticated_client, supervisor_user):
        """Test getting pending topics."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        pending = TopicFactory(company=company, persona=persona, status=ContentStatus.PENDING_APPROVAL)
        draft = TopicFactory(company=company, persona=persona, status=ContentStatus.DRAFT)

        response = authenticated_client.get(f"/api/v1/content/topics/pending/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        topic_ids = [t["id"] for t in response.data["data"]]
        assert str(pending.id) in topic_ids
        assert str(draft.id) not in topic_ids


# =============================================================================
# BLOG POST API TESTS
# =============================================================================


@pytest.mark.django_db
@pytest.mark.integration
class TestBlogPostListAPI:
    """Tests for GET /api/v1/content/blog-posts/"""

    def test_list_blog_posts_for_company(self, authenticated_client, supervisor_user):
        """Test listing blog posts for a company."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        post1 = BlogPostFactory(company=company, persona=persona, topic=topic, title="Post 1")
        post2 = BlogPostFactory(company=company, persona=persona, topic=topic, title="Post 2")
        other_post = BlogPostFactory()

        response = authenticated_client.get(f"/api/v1/content/blog-posts/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["status"] == "success"
        post_ids = [p["id"] for p in response.data["data"]]
        assert str(post1.id) in post_ids
        assert str(post2.id) in post_ids
        assert str(other_post.id) not in post_ids

    def test_filter_blog_posts_by_status(self, authenticated_client, supervisor_user):
        """Test filtering blog posts by status."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        draft = BlogPostFactory(company=company, persona=persona, topic=topic)
        approved = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)

        response = authenticated_client.get(f"/api/v1/content/blog-posts/?companyId={company.id}&status=approved")

        assert response.status_code == status.HTTP_200_OK
        post_ids = [p["id"] for p in response.data["data"]]
        assert str(approved.id) in post_ids
        assert str(draft.id) not in post_ids


@pytest.mark.django_db
@pytest.mark.integration
class TestBlogPostDetailAPI:
    """Tests for GET /api/v1/content/blog-posts/{id}/"""

    def test_get_blog_post_detail(self, authenticated_client, supervisor_user):
        """Test getting blog post details."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        post = BlogPostFactory(
            company=company,
            persona=persona,
            topic=topic,
            title="Test Blog Post",
        )

        response = authenticated_client.get(f"/api/v1/content/blog-posts/{post.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["title"] == "Test Blog Post"

    def test_get_blog_post_by_slug(self, authenticated_client, supervisor_user):
        """Test getting blog post by slug."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        post = BlogPostFactory(
            company=company,
            persona=persona,
            topic=topic,
            slug="test-blog-post-slug",
        )

        response = authenticated_client.get(f"/api/v1/content/blog-posts/by-slug/{post.slug}/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["slug"] == "test-blog-post-slug"


@pytest.mark.django_db
@pytest.mark.integration
class TestBlogPostCreateAPI:
    """Tests for POST /api/v1/content/blog-posts/"""

    def test_create_blog_post(self, authenticated_client, supervisor_user):
        """Test creating a blog post."""
        org = ProOrganizationFactory()
        supervisor_user.organization = org
        supervisor_user.save()
        company = CompanyFactory(organization=org)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)

        response = authenticated_client.post(
            f"/api/v1/content/blog-posts/?companyId={company.id}",
            {
                "topicId": str(topic.id),
                "personaId": str(persona.id),
                "title": "New Blog Post",
                "content": "# New Blog Post\n\nThis is the content.",
                "excerpt": "A brief excerpt",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["data"]["title"] == "New Blog Post"
        assert response.data["data"]["status"] == "draft"


@pytest.mark.django_db
@pytest.mark.integration
class TestBlogPostUpdateAPI:
    """Tests for PATCH /api/v1/content/blog-posts/{id}/"""

    def test_update_blog_post(self, authenticated_client, supervisor_user):
        """Test updating a blog post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        post = BlogPostFactory(company=company, persona=persona, topic=topic, title="Old Title")

        response = authenticated_client.patch(
            f"/api/v1/content/blog-posts/{post.id}/?companyId={company.id}",
            {"title": "New Title", "metaDescription": "Updated meta description"},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["title"] == "New Title"


@pytest.mark.django_db
@pytest.mark.integration
class TestBlogPostDeleteAPI:
    """Tests for DELETE /api/v1/content/blog-posts/{id}/"""

    def test_delete_blog_post(self, authenticated_client, supervisor_user):
        """Test deleting a blog post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        post = BlogPostFactory(company=company, persona=persona, topic=topic)

        response = authenticated_client.delete(f"/api/v1/content/blog-posts/{post.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not BlogPost.objects.filter(id=post.id).exists()


@pytest.mark.django_db
@pytest.mark.integration
class TestBlogPostApprovalAPI:
    """Tests for blog post approval workflow endpoints."""

    def test_submit_blog_post_for_approval(self, authenticated_client, supervisor_user):
        """Test submitting a blog post for approval."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        post = BlogPostFactory(company=company, persona=persona, topic=topic, status=ContentStatus.DRAFT)

        response = authenticated_client.post(
            f"/api/v1/content/blog-posts/{post.id}/submit-for-approval/?companyId={company.id}"
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "pending_approval"

    def test_approve_blog_post(self, authenticated_client, supervisor_user):
        """Test approving a blog post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        post = BlogPostFactory(company=company, persona=persona, topic=topic, status=ContentStatus.PENDING_APPROVAL)

        response = authenticated_client.post(f"/api/v1/content/blog-posts/{post.id}/approve/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "approved"

    def test_reject_blog_post(self, authenticated_client, supervisor_user):
        """Test rejecting a blog post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        post = BlogPostFactory(company=company, persona=persona, topic=topic, status=ContentStatus.PENDING_APPROVAL)

        response = authenticated_client.post(
            f"/api/v1/content/blog-posts/{post.id}/reject/?companyId={company.id}",
            {"reason": "Needs more detail"},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "rejected"

    def test_publish_blog_post(self, authenticated_client, supervisor_user):
        """Test publishing a blog post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        post = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)

        response = authenticated_client.post(
            f"/api/v1/content/blog-posts/{post.id}/publish/?companyId={company.id}",
            {"publishedUrl": "https://example.com/blog/post-1"},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "published"

    def test_get_pending_blog_posts(self, authenticated_client, supervisor_user):
        """Test getting pending blog posts."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        pending = BlogPostFactory(company=company, persona=persona, topic=topic, status=ContentStatus.PENDING_APPROVAL)
        draft = BlogPostFactory(company=company, persona=persona, topic=topic, status=ContentStatus.DRAFT)

        response = authenticated_client.get(f"/api/v1/content/blog-posts/pending/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        post_ids = [p["id"] for p in response.data["data"]]
        assert str(pending.id) in post_ids
        assert str(draft.id) not in post_ids


# =============================================================================
# SOCIAL POST API TESTS
# =============================================================================


@pytest.mark.django_db
@pytest.mark.integration
class TestSocialPostListAPI:
    """Tests for GET /api/v1/content/social-posts/"""

    def test_list_social_posts_for_company(self, authenticated_client, supervisor_user):
        """Test listing social posts for a company."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        post1 = SocialPostFactory(company=company, blog_post=blog)
        post2 = SocialPostFactory(company=company, blog_post=blog)
        other_post = SocialPostFactory()

        response = authenticated_client.get(f"/api/v1/content/social-posts/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["status"] == "success"
        post_ids = [p["id"] for p in response.data["data"]]
        assert str(post1.id) in post_ids
        assert str(post2.id) in post_ids
        assert str(other_post.id) not in post_ids

    def test_filter_social_posts_by_platform(self, authenticated_client, supervisor_user):
        """Test filtering social posts by platform."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        facebook = SocialPostFactory(company=company, blog_post=blog, platform=SocialPlatform.FACEBOOK)
        twitter = SocialPostFactory(company=company, blog_post=blog, platform=SocialPlatform.TWITTER)

        response = authenticated_client.get(f"/api/v1/content/social-posts/?companyId={company.id}&platform=facebook")

        assert response.status_code == status.HTTP_200_OK
        post_ids = [p["id"] for p in response.data["data"]]
        assert str(facebook.id) in post_ids
        assert str(twitter.id) not in post_ids


@pytest.mark.django_db
@pytest.mark.integration
class TestSocialPostDetailAPI:
    """Tests for GET /api/v1/content/social-posts/{id}/"""

    def test_get_social_post_detail(self, authenticated_client, supervisor_user):
        """Test getting social post details."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        post = SocialPostFactory(
            company=company,
            blog_post=blog,
            content="Test social content",
        )

        response = authenticated_client.get(f"/api/v1/content/social-posts/{post.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["content"] == "Test social content"


@pytest.mark.django_db
@pytest.mark.integration
class TestSocialPostCreateAPI:
    """Tests for POST /api/v1/content/social-posts/"""

    def test_create_social_post(self, authenticated_client, supervisor_user):
        """Test creating a social post."""
        org = ProOrganizationFactory()
        supervisor_user.organization = org
        supervisor_user.save()
        company = CompanyFactory(organization=org)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)

        response = authenticated_client.post(
            f"/api/v1/content/social-posts/?companyId={company.id}",
            {
                "blogPostId": str(blog.id),
                "platform": "twitter",
                "content": "Check out our new blog post!",
                "hashtags": ["posthub", "marketing"],
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["data"]["content"] == "Check out our new blog post!"
        assert response.data["data"]["status"] == "draft"


@pytest.mark.django_db
@pytest.mark.integration
class TestSocialPostUpdateAPI:
    """Tests for PATCH /api/v1/content/social-posts/{id}/"""

    def test_update_social_post(self, authenticated_client, supervisor_user):
        """Test updating a social post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        post = SocialPostFactory(company=company, blog_post=blog, content="Old content")

        response = authenticated_client.patch(
            f"/api/v1/content/social-posts/{post.id}/?companyId={company.id}",
            {"content": "Updated content", "callToAction": "Read now!"},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["content"] == "Updated content"


@pytest.mark.django_db
@pytest.mark.integration
class TestSocialPostDeleteAPI:
    """Tests for DELETE /api/v1/content/social-posts/{id}/"""

    def test_delete_social_post(self, authenticated_client, supervisor_user):
        """Test deleting a social post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        post = SocialPostFactory(company=company, blog_post=blog)

        response = authenticated_client.delete(f"/api/v1/content/social-posts/{post.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not SocialPost.objects.filter(id=post.id).exists()


@pytest.mark.django_db
@pytest.mark.integration
class TestSocialPostApprovalAPI:
    """Tests for social post approval workflow endpoints."""

    def test_submit_social_post_for_approval(self, authenticated_client, supervisor_user):
        """Test submitting a social post for approval."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        post = SocialPostFactory(company=company, blog_post=blog, status=ContentStatus.DRAFT)

        response = authenticated_client.post(
            f"/api/v1/content/social-posts/{post.id}/submit-for-approval/?companyId={company.id}"
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "pending_approval"

    def test_approve_social_post(self, authenticated_client, supervisor_user):
        """Test approving a social post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        post = SocialPostFactory(company=company, blog_post=blog, status=ContentStatus.PENDING_APPROVAL)

        response = authenticated_client.post(f"/api/v1/content/social-posts/{post.id}/approve/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "approved"

    def test_reject_social_post(self, authenticated_client, supervisor_user):
        """Test rejecting a social post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        post = SocialPostFactory(company=company, blog_post=blog, status=ContentStatus.PENDING_APPROVAL)

        response = authenticated_client.post(
            f"/api/v1/content/social-posts/{post.id}/reject/?companyId={company.id}",
            {"reason": "Hashtags not relevant"},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "rejected"

    def test_publish_social_post(self, authenticated_client, supervisor_user):
        """Test publishing a social post."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        post = SocialPostFactory(company=company, blog_post=blog, status=ContentStatus.APPROVED)

        response = authenticated_client.post(
            f"/api/v1/content/social-posts/{post.id}/publish/?companyId={company.id}",
            {
                "publishedUrl": "https://twitter.com/post/123",
                "externalPostId": "tweet_123",
            },
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "published"

    def test_get_pending_social_posts(self, authenticated_client, supervisor_user):
        """Test getting pending social posts."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        pending = SocialPostFactory(company=company, blog_post=blog, status=ContentStatus.PENDING_APPROVAL)
        draft = SocialPostFactory(company=company, blog_post=blog, status=ContentStatus.DRAFT)

        response = authenticated_client.get(f"/api/v1/content/social-posts/pending/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        post_ids = [p["id"] for p in response.data["data"]]
        assert str(pending.id) in post_ids
        assert str(draft.id) not in post_ids

    def test_get_scheduled_social_posts(self, authenticated_client, supervisor_user):
        """Test getting scheduled social posts."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)
        topic = ApprovedTopicFactory(company=company, persona=persona)
        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        scheduled = SocialPostFactory(
            company=company,
            blog_post=blog,
            status=ContentStatus.APPROVED,
            scheduled_at=timezone.now() + timezone.timedelta(days=1),
        )
        unscheduled = SocialPostFactory(
            company=company,
            blog_post=blog,
            status=ContentStatus.APPROVED,
            scheduled_at=None,
        )

        response = authenticated_client.get(f"/api/v1/content/social-posts/scheduled/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        post_ids = [p["id"] for p in response.data["data"]]
        assert str(scheduled.id) in post_ids
        assert str(unscheduled.id) not in post_ids


# =============================================================================
# CONTENT STATS API TESTS
# =============================================================================


@pytest.mark.django_db
@pytest.mark.integration
class TestContentStatsAPI:
    """Tests for GET /api/v1/content/stats/"""

    def test_get_content_stats(self, authenticated_client, supervisor_user):
        """Test getting content statistics."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)

        TopicFactory(company=company, persona=persona, status=ContentStatus.DRAFT)
        TopicFactory(company=company, persona=persona, status=ContentStatus.APPROVED)
        approved_topic = ApprovedTopicFactory(company=company, persona=persona)

        blog = BlogPostFactory(company=company, persona=persona, topic=approved_topic)
        SocialPostFactory(company=company, blog_post=blog, platform=SocialPlatform.FACEBOOK)
        SocialPostFactory(company=company, blog_post=blog, platform=SocialPlatform.TWITTER)

        response = authenticated_client.get(f"/api/v1/content/stats/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["status"] == "success"
        assert "topics" in response.data["data"]
        assert "blogPosts" in response.data["data"]
        assert "socialPosts" in response.data["data"]


# =============================================================================
# PENDING APPROVALS API TESTS
# =============================================================================


@pytest.mark.django_db
@pytest.mark.integration
class TestPendingApprovalsAPI:
    """Tests for GET /api/v1/content/pending-approvals/"""

    def test_get_pending_approvals_count(self, authenticated_client, supervisor_user):
        """Test getting pending approvals count."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company)

        TopicFactory(company=company, persona=persona, status=ContentStatus.PENDING_APPROVAL)
        TopicFactory(company=company, persona=persona, status=ContentStatus.PENDING_APPROVAL)
        TopicFactory(company=company, persona=persona, status=ContentStatus.DRAFT)

        topic = ApprovedTopicFactory(company=company, persona=persona)
        BlogPostFactory(company=company, persona=persona, topic=topic, status=ContentStatus.PENDING_APPROVAL)

        blog = ApprovedBlogPostFactory(company=company, persona=persona, topic=topic)
        SocialPostFactory(company=company, blog_post=blog, status=ContentStatus.PENDING_APPROVAL)
        SocialPostFactory(company=company, blog_post=blog, status=ContentStatus.PENDING_APPROVAL)
        SocialPostFactory(company=company, blog_post=blog, status=ContentStatus.PENDING_APPROVAL)

        response = authenticated_client.get(f"/api/v1/content/pending-approvals/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["status"] == "success"
        assert response.data["data"]["topics"] == 2
        assert response.data["data"]["blogPosts"] == 1
        assert response.data["data"]["socialPosts"] == 3


# =============================================================================
# TENANT ISOLATION TESTS
# =============================================================================


@pytest.mark.django_db
@pytest.mark.integration
class TestContentTenantIsolation:
    """Tests for tenant isolation across all content endpoints."""

    def test_cannot_access_other_company_topic(self, authenticated_client, supervisor_user):
        """Test that users cannot access topics from other companies."""
        my_company = CompanyFactory(organization=supervisor_user.organization)
        other_topic = TopicFactory()

        response = authenticated_client.get(f"/api/v1/content/topics/{other_topic.id}/?companyId={my_company.id}")

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_cannot_access_other_company_blog_post(self, authenticated_client, supervisor_user):
        """Test that users cannot access blog posts from other companies."""
        my_company = CompanyFactory(organization=supervisor_user.organization)
        other_post = BlogPostFactory()

        response = authenticated_client.get(f"/api/v1/content/blog-posts/{other_post.id}/?companyId={my_company.id}")

        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_cannot_access_other_company_social_post(self, authenticated_client, supervisor_user):
        """Test that users cannot access social posts from other companies."""
        my_company = CompanyFactory(organization=supervisor_user.organization)
        other_post = SocialPostFactory()

        response = authenticated_client.get(f"/api/v1/content/social-posts/{other_post.id}/?companyId={my_company.id}")

        assert response.status_code == status.HTTP_404_NOT_FOUND
