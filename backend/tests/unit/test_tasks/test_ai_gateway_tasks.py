"""
Unit tests for AI Gateway Celery tasks.

Tests for AI generation tasks with mocked external providers.
Uses pytest fixtures and factory_boy for test data.
"""

import uuid
from unittest.mock import MagicMock, patch

import pytest

from apps.ai_gateway.models import AIJob, JobStatus, JobType
from apps.ai_gateway.tasks import (
    cancel_job_task,
    generate_blogpost_task,
    generate_personas_task,
    generate_social_posts_task,
    generate_topics_task,
    regenerate_blogpost_task,
    scrape_company_dna_task,
)
from apps.companies.models import CompanyDNA
from apps.content.models import BlogPost, ContentStatus, SocialPost, Topic
from apps.personas.models import Persona
from tests.factories import (
    ActivePersonaFactory,
    BlogPostFactory,
    CompanyDNAFactory,
    CompanyFactory,
    OrganizationFactory,
    TopicFactory,
    UserFactory,
)


@pytest.fixture
def mock_celery_request():
    """Mock Celery request with task ID."""
    request = MagicMock()
    request.id = "test-celery-task-id"
    return request


@pytest.mark.django_db
class TestScrapeCompanyDNATask:
    """Tests for company DNA scraping task."""

    def test_task_job_not_found(self):
        """Test task handles job not found."""
        result = scrape_company_dna_task.apply(args=["00000000-0000-0000-0000-000000000000"]).get()
        assert result == {"error": "Job not found"}

    @patch("apps.ai_gateway.tasks.scrape_company_dna")
    def test_task_success(self, mock_scrape):
        """Test successful DNA scraping."""
        company = CompanyFactory(
            name="Test Company",
            website="https://testcompany.com",
        )
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.SCRAPE_DNA,
            input_data={"website": "https://testcompany.com", "name": "Test Company"},
        )

        mock_scrape.return_value = {
            "mission": "To innovate",
            "vision": "Leading the industry",
            "values": ["innovation", "integrity"],
            "target_audience": "Tech companies",
            "audience_pain_points": ["complexity", "cost"],
            "audience_desires": ["efficiency", "growth"],
            "usp": "Best in class solution",
            "tone_formal_casual": 60,
            "tone_serious_playful": 40,
            "content_themes": ["technology", "leadership"],
            "competitors": ["CompetitorA", "CompetitorB"],
        }

        result = scrape_company_dna_task.apply(args=[str(job.id)], task_id="test-celery-task-id").get()

        job.refresh_from_db()
        assert job.status == JobStatus.COMPLETED
        assert job.celery_task_id == "test-celery-task-id"
        assert result["mission"] == "To innovate"

        # Verify DNA was created
        dna = CompanyDNA.objects.get(company=company)
        assert dna.mission == "To innovate"
        assert dna.values == ["innovation", "integrity"]

    @patch("apps.ai_gateway.tasks.scrape_company_dna")
    def test_task_failure_marks_job_failed(self, mock_scrape):
        """Test failed task marks job as failed after max retries."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.SCRAPE_DNA,
            input_data={},
            retry_count=3,  # Already at max retries
            max_retries=3,
        )

        mock_scrape.side_effect = Exception("API Error")

        # Task swallows the exception when max retries are exceeded
        scrape_company_dna_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert job.status == JobStatus.FAILED
        assert "API Error" in job.error_message


@pytest.mark.django_db
class TestGeneratePersonasTask:
    """Tests for persona generation task."""

    def test_task_job_not_found(self):
        """Test task handles job not found."""
        result = generate_personas_task.apply(args=["00000000-0000-0000-0000-000000000000"]).get()
        assert result == {"error": "Job not found"}

    def test_task_no_company_dna(self):
        """Test task handles missing company DNA."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_PERSONAS,
            input_data={"count": 3},
        )

        result = generate_personas_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert result == {"error": "Company DNA not found"}
        assert job.status == JobStatus.FAILED

    @patch("apps.ai_gateway.tasks.generate_personas")
    def test_task_success(self, mock_generate):
        """Test successful persona generation."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_PERSONAS,
            input_data={"count": 2},
        )

        mock_generate.return_value = [
            {
                "name": "Persona One",
                "bio": "Bio for persona one",
                "archetype": "The Expert",
                "mbti": "INTJ",
                "values": ["knowledge", "precision"],
                "frustrations": ["inefficiency"],
                "vocabulary_level": "professional",
                "sentence_style": "concise",
                "formality_level": 75,
                "humor_level": 20,
                "emoji_usage": "minimal",
            },
            {
                "name": "Persona Two",
                "bio": "Bio for persona two",
                "archetype": "The Innovator",
                "mbti": "ENTP",
                "values": ["creativity", "progress"],
                "frustrations": ["stagnation"],
                "vocabulary_level": "accessible",
                "sentence_style": "flowing",
                "formality_level": 50,
                "humor_level": 60,
                "emoji_usage": "moderate",
            },
        ]

        result = generate_personas_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert job.status == JobStatus.COMPLETED
        assert result["count"] == 2
        assert len(result["persona_ids"]) == 2

        # Verify personas were created
        personas = Persona.objects.filter(company=company)
        assert personas.count() == 2
        assert personas.filter(name="Persona One").exists()
        assert personas.filter(name="Persona Two").exists()


@pytest.mark.django_db
class TestGenerateTopicsTask:
    """Tests for topic generation task."""

    def test_task_job_not_found(self):
        """Test task handles job not found."""
        result = generate_topics_task.apply(args=["00000000-0000-0000-0000-000000000000"]).get()
        assert result == {"error": "Job not found"}

    def test_task_persona_not_found(self):
        """Test task handles missing persona."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_TOPICS,
            input_data={
                "persona_id": "00000000-0000-0000-0000-000000000000",
                "month": "2024-01",
                "count": 4,
            },
        )

        generate_topics_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert job.status == JobStatus.FAILED

    @patch("apps.ai_gateway.tasks.generate_topics")
    def test_task_success(self, mock_generate):
        """Test successful topic generation."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)
        persona = ActivePersonaFactory(company=company)
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_TOPICS,
            input_data={
                "persona_id": str(persona.id),
                "month": "2024-01",
                "count": 3,
            },
        )

        mock_generate.return_value = [
            {
                "title": "Topic One",
                "description": "Description for topic one",
                "keywords": ["keyword1", "keyword2"],
            },
            {
                "title": "Topic Two",
                "description": "Description for topic two",
                "keywords": ["keyword3", "keyword4"],
            },
            {
                "title": "Topic Three",
                "description": "Description for topic three",
                "keywords": ["keyword5"],
            },
        ]

        result = generate_topics_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert job.status == JobStatus.COMPLETED
        assert result["count"] == 3
        assert len(result["topic_ids"]) == 3

        # Verify topics were created
        topics = Topic.objects.filter(company=company, persona=persona)
        assert topics.count() == 3
        assert topics.filter(title="Topic One").exists()


@pytest.mark.django_db
class TestGenerateBlogPostTask:
    """Tests for blog post generation task."""

    def test_task_job_not_found(self):
        """Test task handles job not found."""
        result = generate_blogpost_task.apply(args=["00000000-0000-0000-0000-000000000000"]).get()
        assert result == {"error": "Job not found"}

    def test_task_topic_not_found(self):
        """Test task handles missing topic."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_BLOGPOST,
            input_data={
                "topic_id": "00000000-0000-0000-0000-000000000000",
            },
        )

        result = generate_blogpost_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert result == {"error": "Topic not found"}
        assert job.status == JobStatus.FAILED

    @patch("apps.ai_gateway.tasks.generate_blogpost")
    def test_task_success(self, mock_generate):
        """Test successful blog post generation."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(company=company, persona=persona)
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_BLOGPOST,
            input_data={
                "topic_id": str(topic.id),
            },
        )

        mock_generate.return_value = {
            "title": "Generated Blog Post Title",
            "content": "# Introduction\n\nThis is the generated blog content...",
            "excerpt": "A compelling excerpt for the blog post.",
            "meta_title": "SEO Optimized Title",
            "meta_description": "SEO meta description for the post.",
            "keywords": ["keyword1", "keyword2", "keyword3"],
            "featured_image_prompt": "A professional image showing...",
        }

        result = generate_blogpost_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert job.status == JobStatus.COMPLETED
        assert "blog_post_id" in result

        # Verify blog post was created
        blog_post = BlogPost.objects.get(id=result["blog_post_id"])
        assert blog_post.title == "Generated Blog Post Title"
        assert blog_post.topic == topic
        assert blog_post.persona == persona
        assert blog_post.status == ContentStatus.PENDING_APPROVAL


@pytest.mark.django_db
class TestGenerateSocialPostsTask:
    """Tests for social posts generation task."""

    def test_task_job_not_found(self):
        """Test task handles job not found."""
        result = generate_social_posts_task.apply(args=["00000000-0000-0000-0000-000000000000"]).get()
        assert result == {"error": "Job not found"}

    def test_task_blog_post_not_found(self):
        """Test task handles missing blog post."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_SOCIAL,
            input_data={
                "blog_post_id": "00000000-0000-0000-0000-000000000000",
                "platforms": ["facebook", "linkedin"],
            },
        )

        result = generate_social_posts_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert result == {"error": "Blog post not found"}
        assert job.status == JobStatus.FAILED

    @patch("apps.ai_gateway.tasks.generate_social_posts")
    def test_task_success(self, mock_generate):
        """Test successful social posts generation."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(company=company, persona=persona)
        blog_post = BlogPostFactory(company=company, persona=persona, topic=topic)
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_SOCIAL,
            input_data={
                "blog_post_id": str(blog_post.id),
                "platforms": ["facebook", "linkedin", "instagram"],
            },
        )

        mock_generate.return_value = [
            {
                "platform": "facebook",
                "content": "Facebook post content here...",
                "hashtags": ["#tech", "#innovation"],
                "call_to_action": "Learn more at...",
                "image_prompt": "Professional business image",
                "character_count": 120,
            },
            {
                "platform": "linkedin",
                "content": "LinkedIn post content here...",
                "hashtags": ["#business", "#leadership"],
                "call_to_action": "Connect with us",
                "image_prompt": "Corporate team image",
                "character_count": 150,
            },
            {
                "platform": "instagram",
                "content": "Instagram caption here...",
                "hashtags": ["#instagood", "#tech"],
                "call_to_action": "Link in bio",
                "image_prompt": "Engaging visual",
                "character_count": 100,
            },
        ]

        result = generate_social_posts_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert job.status == JobStatus.COMPLETED
        assert result["count"] == 3
        assert len(result["social_post_ids"]) == 3

        # Verify social posts were created
        social_posts = SocialPost.objects.filter(blog_post=blog_post)
        assert social_posts.count() == 3
        assert social_posts.filter(platform="facebook").exists()
        assert social_posts.filter(platform="linkedin").exists()
        assert social_posts.filter(platform="instagram").exists()


@pytest.mark.django_db
class TestRegenerateBlogpostTask:
    """Tests for blog post regeneration task."""

    def test_task_job_not_found(self):
        """Test task handles job not found."""
        result = regenerate_blogpost_task.apply(args=["00000000-0000-0000-0000-000000000000"]).get()
        assert result == {"error": "Job not found"}

    def test_task_blog_post_not_found(self):
        """Test task handles missing blog post."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_BLOGPOST,  # Regeneration uses same type
            input_data={
                "blog_post_id": "00000000-0000-0000-0000-000000000000",
            },
        )

        result = regenerate_blogpost_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert result == {"error": "Blog post not found"}
        assert job.status == JobStatus.FAILED

    @patch("apps.ai_gateway.tasks.generate_blogpost")
    def test_task_success_updates_existing_post(self, mock_generate):
        """Test successful regeneration updates existing blog post."""
        org = OrganizationFactory()
        user = UserFactory(organization=org)
        company = CompanyFactory(organization=org)
        CompanyDNAFactory(company=company)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(company=company, persona=persona)
        blog_post = BlogPostFactory(
            company=company,
            persona=persona,
            topic=topic,
            title="Original Title",
            content="Original content",
        )
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_BLOGPOST,  # Regeneration uses same type
            input_data={
                "blog_post_id": str(blog_post.id),
                "feedback": "Make it more engaging",
            },
            created_by=user,
        )

        mock_generate.return_value = {
            "title": "Regenerated Title",
            "content": "# New Content\n\nMore engaging content here...",
            "excerpt": "New excerpt",
            "meta_title": "New SEO Title",
            "meta_description": "New meta description",
            "keywords": ["new", "keywords"],
            "featured_image_prompt": "New image prompt",
        }

        result = regenerate_blogpost_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        blog_post.refresh_from_db()

        assert job.status == JobStatus.COMPLETED
        assert result["regenerated"] is True
        assert blog_post.title == "Regenerated Title"
        assert "engaging" in blog_post.content

    @patch("apps.ai_gateway.tasks.generate_blogpost")
    def test_task_preserves_title_when_flag_set(self, mock_generate):
        """Test regeneration preserves title when preserve_title flag is set."""
        org = OrganizationFactory()
        user = UserFactory(organization=org)
        company = CompanyFactory(organization=org)
        CompanyDNAFactory(company=company)
        persona = ActivePersonaFactory(company=company)
        topic = TopicFactory(company=company, persona=persona)
        blog_post = BlogPostFactory(
            company=company,
            persona=persona,
            topic=topic,
            title="Original Title",
            content="Original content",
        )
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_BLOGPOST,  # Regeneration uses same type
            input_data={
                "blog_post_id": str(blog_post.id),
                "preserve_title": True,
            },
            created_by=user,
        )

        mock_generate.return_value = {
            "title": "Should Not Use This Title",
            "content": "# New Content\n\nRegenerated content...",
            "excerpt": "New excerpt",
        }

        regenerate_blogpost_task.apply(args=[str(job.id)]).get()

        blog_post.refresh_from_db()
        assert blog_post.title == "Original Title"


@pytest.mark.django_db
class TestCancelJobTask:
    """Tests for job cancellation task."""

    def test_cancel_nonexistent_job(self):
        """Test cancelling non-existent job."""
        # Use a random UUID that is unlikely to exist
        random_id = str(uuid.uuid4())
        result = cancel_job_task.apply(args=[random_id]).get()

        assert result == {"error": "Job not found", "cancelled": False}

    def test_cancel_finished_job(self):
        """Test cancelling already finished job."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_TOPICS,
            status=JobStatus.COMPLETED,
        )

        result = cancel_job_task.apply(args=[str(job.id)]).get()

        assert result == {"error": "Job already finished", "cancelled": False}

    @patch("config.celery.app.control.revoke")
    def test_cancel_pending_job_success(self, mock_revoke):
        """Test successfully cancelling a pending job."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_TOPICS,
            status=JobStatus.PENDING,
            celery_task_id="test-celery-id",
        )

        result = cancel_job_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert result == {"cancelled": True, "job_id": str(job.id)}
        assert job.status == JobStatus.CANCELLED
        mock_revoke.assert_called_once_with("test-celery-id", terminate=True)

    @patch("config.celery.app.control.revoke")
    def test_cancel_processing_job_success(self, mock_revoke):
        """Test successfully cancelling a processing job."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_BLOGPOST,
            status=JobStatus.PROCESSING,
            celery_task_id="test-celery-id-2",
        )

        result = cancel_job_task.apply(args=[str(job.id)]).get()

        job.refresh_from_db()
        assert result == {"cancelled": True, "job_id": str(job.id)}
        assert job.status == JobStatus.CANCELLED
