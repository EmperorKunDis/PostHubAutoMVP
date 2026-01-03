"""
Unit tests for AI Gateway services.

Tests for AI generation functions with real providers.
Tests are skipped when API keys are not configured.
"""

from unittest.mock import MagicMock, patch

from django.conf import settings

import pytest

from apps.ai_gateway.models import AIJob, JobStatus, JobType
from apps.ai_gateway.services import get_research_provider, get_text_provider
from tests.factories import CompanyFactory

# Check if API keys are configured
HAS_GEMINI_KEY = bool(getattr(settings, "GEMINI_API_KEY", None))
HAS_PERPLEXITY_KEY = bool(getattr(settings, "PERPLEXITY_API_KEY", None))


@pytest.mark.django_db
class TestProviderFactories:
    """Tests for provider factory functions."""

    @pytest.mark.skipif(not HAS_GEMINI_KEY, reason="GEMINI_API_KEY not configured")
    def test_get_text_provider_returns_gemini(self):
        """Test text provider returns Gemini provider."""
        from apps.ai_gateway.providers.gemini import GeminiProvider

        provider = get_text_provider()
        assert isinstance(provider, GeminiProvider)

    @pytest.mark.skipif(not HAS_PERPLEXITY_KEY, reason="PERPLEXITY_API_KEY not configured")
    def test_get_research_provider_returns_perplexity(self):
        """Test research provider returns Perplexity provider."""
        from apps.ai_gateway.providers.perplexity import PerplexityProvider

        provider = get_research_provider()
        assert isinstance(provider, PerplexityProvider)


@pytest.mark.django_db
class TestAIJobModel:
    """Tests for AIJob model."""

    def test_job_created_with_pending_status(self):
        """Test job is created with PENDING status."""
        company = CompanyFactory()

        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_TOPICS,
            input_data={"persona_id": "test-id"},
        )

        assert job.status == JobStatus.PENDING
        assert job.output_data == {}
        assert job.error_message == ""

    def test_job_status_transitions(self):
        """Test job status can transition correctly."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_TOPICS,
        )

        # Pending -> Processing
        job.status = JobStatus.PROCESSING
        job.save()
        job.refresh_from_db()
        assert job.status == JobStatus.PROCESSING

        # Processing -> Completed
        job.status = JobStatus.COMPLETED
        job.output_data = {"topics": []}
        job.save()
        job.refresh_from_db()
        assert job.status == JobStatus.COMPLETED
        assert job.output_data == {"topics": []}

    def test_job_failure_stores_error(self):
        """Test job failure stores error message."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.SCRAPE_DNA,
        )

        job.status = JobStatus.FAILED
        job.error_message = "Provider API error: rate limit exceeded"
        job.save()
        job.refresh_from_db()

        assert job.status == JobStatus.FAILED
        assert "rate limit" in job.error_message

    def test_is_finished_property(self):
        """Test is_finished computed property."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_BLOGPOST,
        )

        # Pending - not finished
        assert job.is_finished is False

        # Processing - not finished
        job.status = JobStatus.PROCESSING
        assert job.is_finished is False

        # Completed - finished
        job.status = JobStatus.COMPLETED
        assert job.is_finished is True

        # Failed - finished
        job.status = JobStatus.FAILED
        assert job.is_finished is True

        # Cancelled - finished
        job.status = JobStatus.CANCELLED
        assert job.is_finished is True


@pytest.mark.django_db
class TestAIJobProgress:
    """Tests for AIJob progress tracking."""

    def test_job_progress_starts_at_zero(self):
        """Test job progress starts at 0."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_PERSONAS,
        )

        assert job.progress == 0
        assert job.progress_message == ""

    def test_job_progress_can_be_updated(self):
        """Test job progress can be updated."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_BLOGPOST,
        )

        job.progress = 50
        job.progress_message = "Generating content..."
        job.save()
        job.refresh_from_db()

        assert job.progress == 50
        assert job.progress_message == "Generating content..."

    def test_job_progress_at_100_when_completed(self):
        """Test job can reach 100% progress."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_TOPICS,
        )

        job.status = JobStatus.COMPLETED
        job.progress = 100
        job.progress_message = "Complete"
        job.save()
        job.refresh_from_db()

        assert job.progress == 100
        assert job.is_finished is True


@pytest.mark.django_db
class TestAIJobRetries:
    """Tests for AIJob retry handling."""

    def test_job_retry_count_starts_at_zero(self):
        """Test job retry_count starts at 0."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.SCRAPE_DNA,
        )

        assert job.retry_count == 0

    def test_job_can_track_retries(self):
        """Test job retry count can be incremented."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_SOCIAL,
            max_retries=3,
        )

        job.retry_count = 1
        job.save()
        job.refresh_from_db()

        assert job.retry_count == 1
        assert job.max_retries == 3

    def test_job_max_retries_default(self):
        """Test job has default max_retries."""
        company = CompanyFactory()
        job = AIJob.objects.create(
            company=company,
            job_type=JobType.GENERATE_TOPICS,
        )

        # Check default value exists
        assert hasattr(job, "max_retries")


@pytest.mark.django_db
class TestScrapeCompanyDNAService:
    """Tests for scrape_company_dna service function."""

    @patch("apps.ai_gateway.services.get_research_provider")
    def test_scrape_company_dna_calls_provider(self, mock_get_provider):
        """Test scrape_company_dna calls the research provider."""
        from apps.ai_gateway.services import scrape_company_dna

        mock_provider = MagicMock()
        # Return a text response with proper nested structure
        mock_response = """
{
  "brand_identity": {
    "mission": "To innovate",
    "vision": "Leading the industry",
    "values": ["innovation"],
    "usp": "Cutting-edge technology"
  },
  "target_audience": {
    "primary_audience": "Tech enthusiasts"
  }
}
"""
        mock_provider.generate_text.return_value = mock_response
        mock_get_provider.return_value = mock_provider

        result = scrape_company_dna(
            website="https://example.com",
            company_name="Example Corp",
        )

        mock_get_provider.assert_called_once()
        mock_provider.generate_text.assert_called_once()
        assert result["mission"] == "To innovate"


@pytest.mark.django_db
class TestGeneratePersonasService:
    """Tests for generate_personas service function."""

    @patch("apps.ai_gateway.services.get_text_provider")
    def test_generate_personas_calls_provider(self, mock_get_provider):
        """Test generate_personas calls the text provider."""
        from apps.ai_gateway.services import generate_personas

        mock_provider = MagicMock()
        # Return a text response (as the service calls generate_text)
        mock_response = """
{
  "personas": [
    {
      "name": "Tech Innovator",
      "bio": "Early adopter of technology",
      "age_range": "25-35",
      "gender": "any",
      "location": "Urban areas",
      "occupation": "Software Engineer",
      "income_level": "High",
      "education": "Bachelor's degree",
      "family_status": "Single",
      "psychographics": "Innovative, curious",
      "interests": ["Technology", "AI"],
      "values": ["Innovation"],
      "pain_points": ["Slow adoption"],
      "goals": ["Stay cutting-edge"],
      "brand_archetype": "explorer",
      "communication_preferences": "Email, social media",
      "mbti": "INTJ",
      "content_themes": ["Tech trends"],
      "hashtag_style": "minimal"
    },
    {
      "name": "Business Leader",
      "bio": "Decision maker",
      "age_range": "35-50",
      "gender": "any",
      "location": "Metropolitan",
      "occupation": "CEO",
      "income_level": "Very high",
      "education": "MBA",
      "family_status": "Married",
      "psychographics": "Strategic, ambitious",
      "interests": ["Business", "Leadership"],
      "values": ["Excellence"],
      "pain_points": ["Competition"],
      "goals": ["Market leadership"],
      "brand_archetype": "ruler",
      "communication_preferences": "Professional networks",
      "mbti": "ENTJ",
      "content_themes": ["Business strategy"],
      "hashtag_style": "professional"
    }
  ]
}
"""
        mock_provider.generate_text.return_value = mock_response
        mock_get_provider.return_value = mock_provider

        result = generate_personas(
            company_dna={"mission": "Test mission", "values": ["value1"]},
            count=2,
        )

        mock_get_provider.assert_called_once()
        mock_provider.generate_text.assert_called_once()
        assert len(result) == 2


@pytest.mark.django_db
class TestGenerateTopicsService:
    """Tests for generate_topics service function."""

    @patch("apps.ai_gateway.services.get_text_provider")
    def test_generate_topics_calls_provider(self, mock_get_provider):
        """Test generate_topics calls the text provider."""
        from apps.ai_gateway.services import generate_topics

        mock_provider = MagicMock()
        mock_provider.generate_json.return_value = {
            "topics": [
                {"title": "Topic 1", "description": "Desc 1"},
                {"title": "Topic 2", "description": "Desc 2"},
            ]
        }
        mock_get_provider.return_value = mock_provider

        result = generate_topics(
            company_dna={"mission": "Test mission"},
            persona={"name": "Test Persona"},
            month="January",
            count=2,
        )

        mock_get_provider.assert_called_once()
        mock_provider.generate_json.assert_called_once()
        assert len(result) == 2


@pytest.mark.django_db
class TestGenerateBlogpostService:
    """Tests for generate_blogpost service function."""

    @patch("apps.ai_gateway.services.get_text_provider")
    def test_generate_blogpost_calls_provider(self, mock_get_provider):
        """Test generate_blogpost calls the text provider."""
        from apps.ai_gateway.services import generate_blogpost

        mock_provider = MagicMock()
        mock_provider.generate_json.return_value = {
            "title": "Test Blog Post",
            "content": "# Introduction\n\nTest content...",
            "excerpt": "Test excerpt",
        }
        mock_get_provider.return_value = mock_provider

        result = generate_blogpost(
            company_dna={"mission": "Test mission"},
            persona={"name": "Test Persona"},
            topic={"title": "Test Topic", "description": "Topic desc"},
        )

        mock_get_provider.assert_called_once()
        mock_provider.generate_json.assert_called_once()
        assert result["title"] == "Test Blog Post"


@pytest.mark.django_db
class TestGenerateSocialPostsService:
    """Tests for generate_social_posts service function."""

    @patch("apps.ai_gateway.services.get_text_provider")
    def test_generate_social_posts_calls_provider(self, mock_get_provider):
        """Test generate_social_posts calls the text provider."""
        from apps.ai_gateway.services import generate_social_posts

        mock_provider = MagicMock()
        mock_provider.generate_json.return_value = {
            "posts": [
                {"platform": "facebook", "content": "FB post"},
                {"platform": "linkedin", "content": "LI post"},
            ]
        }
        mock_get_provider.return_value = mock_provider

        result = generate_social_posts(
            company_dna={"mission": "Test mission"},
            blog_post={"title": "Blog", "content": "Content"},
            persona={"name": "Test Persona"},
            platforms=["facebook", "linkedin"],
        )

        mock_get_provider.assert_called_once()
        mock_provider.generate_json.assert_called_once()
        assert len(result) == 2
