"""
Celery tasks for AI Gateway.

CRITICAL: All AI operations MUST go through these tasks, NEVER direct HTTP calls!

Tasks handle:
- Job status management
- Retry logic
- Error handling
- Result persistence
"""

import logging

from django.db import transaction
from django.utils import timezone

from celery import shared_task

from apps.ai_gateway.models import AIJob
from apps.ai_gateway.providers.base import AIProviderError, AIRateLimitError
from apps.ai_gateway.services import (
    generate_blogpost,
    generate_personas,
    generate_social_posts,
    generate_topics,
    scrape_company_dna,
)

logger = logging.getLogger(__name__)


def _handle_task_error(job: AIJob, error: Exception, task_self) -> None:
    """
    Handle task error with retry logic.

    Args:
        job: The AIJob instance
        error: The exception that occurred
        task_self: The Celery task instance (self)
    """
    job.increment_retry()

    error_details = {
        "error_type": type(error).__name__,
        "error_message": str(error),
    }
    if isinstance(error, AIProviderError):
        error_details.update(error.to_dict())

    if job.can_retry:
        logger.warning(f"Job {job.id} failed (attempt {job.retry_count}/{job.max_retries}), retrying: {error}")
        # Exponential backoff: 60s, 120s, 240s
        countdown = 60 * (2 ** (job.retry_count - 1))

        if isinstance(error, AIRateLimitError):
            # Longer delay for rate limits
            countdown = max(countdown, 300)

        raise task_self.retry(exc=error, countdown=countdown)
    else:
        logger.error(f"Job {job.id} failed permanently after {job.retry_count} attempts: {error}")
        job.mark_failed(str(error), error_details)


@shared_task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    queue="ai_jobs",
    autoretry_for=(AIRateLimitError,),
    retry_backoff=True,
    retry_backoff_max=600,
)
def scrape_company_dna_task(self, job_id: str) -> dict:
    """
    Scrape company DNA using Perplexity.

    Args:
        job_id: UUID of the AIJob

    Returns:
        Dict with scraped DNA data
    """
    try:
        job = AIJob.objects.select_related("company").get(id=job_id)
    except AIJob.DoesNotExist:
        logger.error(f"Job {job_id} not found")
        return {"error": "Job not found"}

    job.celery_task_id = self.request.id
    job.mark_processing()
    job.update_progress(10, "Starting DNA analysis")

    try:
        company = job.company
        job.update_progress(20, "Researching company information")

        result = scrape_company_dna(
            website=job.input_data.get("website", company.website),
            company_name=job.input_data.get("name", company.name),
        )

        job.update_progress(70, "Processing company DNA data")

        job.update_progress(70, "Processing company DNA data")

        # Update CompanyDNA with all fields
        with transaction.atomic():
            from apps.companies.models import CompanyDNA

            dna, created = CompanyDNA.objects.get_or_create(company=company)

            _update_brand_identity(dna, result)
            _update_business_facts(dna, result)
            _update_social_media(dna, result)
            _update_seo_tech(dna, result)
            _update_reputation(dna, result)
            _update_audience(dna, result)
            _update_products(dna, result)
            _update_local_business(dna, result)
            _update_content_dna(dna, result)
            _update_ai_config(dna, result)

            # Metadata
            dna.scraped_from_url = job.input_data.get("website", company.website)
            dna.scraped_at = timezone.now()
            dna.save()

        job.update_progress(100, "DNA analysis complete")
        job.mark_completed(result)
        logger.info(f"Job {job_id} completed: DNA scraped for {company.name}")
        return result

    except Exception as e:
        _handle_task_error(job, e, self)


def _update_brand_identity(dna, result):
    dna.mission = result.get("mission", "") or dna.mission
    dna.vision = result.get("vision", "") or dna.vision
    dna.values = result.get("values", []) or dna.values
    dna.usp = result.get("usp", "") or dna.usp
    dna.tagline = result.get("tagline", "") or dna.tagline
    dna.logo_url_primary = result.get("logo_url_primary", "") or dna.logo_url_primary
    dna.logo_url_icon = result.get("logo_url_icon", "") or dna.logo_url_icon
    dna.primary_color = result.get("primary_color", "") or dna.primary_color
    dna.secondary_color = result.get("secondary_color", "") or dna.secondary_color
    dna.accent_color = result.get("accent_color", "") or dna.accent_color
    dna.background_color = result.get("background_color", "") or dna.background_color
    dna.font_primary = result.get("font_primary", "") or dna.font_primary
    dna.font_secondary = result.get("font_secondary", "") or dna.font_secondary
    dna.emoji_style = result.get("emoji_style", []) or dna.emoji_style
    dna.forbidden_words = result.get("forbidden_words", []) or dna.forbidden_words


def _update_business_facts(dna, result):
    if result.get("legal_name"):
        dna.legal_name = result["legal_name"]
    if result.get("founded_year"):
        dna.founded_year = result["founded_year"]
    if result.get("employee_count"):
        dna.employee_count = result["employee_count"]
    if result.get("revenue_range"):
        dna.revenue_range = result["revenue_range"]
    dna.operating_markets = result.get("operating_markets", []) or dna.operating_markets
    if result.get("business_type"):
        dna.business_type = result["business_type"]
    if result.get("business_model"):
        dna.business_model = result["business_model"]
    dna.key_partners = result.get("key_partners", []) or dna.key_partners
    if result.get("tax_id"):
        dna.tax_id = result["tax_id"]
    if result.get("stock_symbol"):
        dna.stock_symbol = result["stock_symbol"]


def _update_social_media(dna, result):
    if result.get("best_platform"):
        dna.best_platform = result["best_platform"]
    if result.get("posting_frequency"):
        dna.posting_frequency = result["posting_frequency"]
    if result.get("preferred_format"):
        dna.preferred_format = result["preferred_format"]
    if result.get("avg_engagement_rate"):
        dna.avg_engagement_rate = result["avg_engagement_rate"]
    dna.top_hashtags = result.get("top_hashtags", []) or dna.top_hashtags
    if result.get("branded_hashtag"):
        dna.branded_hashtag = result["branded_hashtag"]
    if result.get("community_size_total"):
        dna.community_size_total = result["community_size_total"]
    if result.get("response_time"):
        dna.response_time = result["response_time"]
    dna.influencer_mentions = result.get("influencer_mentions", []) or dna.influencer_mentions
    if result.get("social_handles"):
        dna.social_handles = result["social_handles"]


def _update_seo_tech(dna, result):
    if result.get("meta_title"):
        dna.meta_title = result["meta_title"]
    if result.get("meta_description"):
        dna.meta_description = result["meta_description"]
    dna.top_keywords_organic = result.get("top_keywords_organic", []) or dna.top_keywords_organic
    if result.get("domain_authority"):
        dna.domain_authority = result["domain_authority"]
    if result.get("blog_url"):
        dna.blog_url = result["blog_url"]
    if result.get("website_speed"):
        dna.website_speed = result["website_speed"]
    if result.get("technology_stack"):
        dna.technology_stack = result["technology_stack"]


def _update_reputation(dna, result):
    if result.get("google_rating"):
        dna.google_rating = result["google_rating"]
    if result.get("google_reviews_count"):
        dna.google_reviews_count = result["google_reviews_count"]
    if result.get("trustpilot_score"):
        dna.trustpilot_score = result["trustpilot_score"]
    if result.get("featured_testimonial"):
        dna.featured_testimonial = result["featured_testimonial"]
    dna.awards = result.get("awards", []) or dna.awards
    dna.certifications = result.get("certifications", []) or dna.certifications
    dna.press_mentions = result.get("press_mentions", []) or dna.press_mentions


def _update_audience(dna, result):
    dna.target_audience = result.get("target_audience", "") or dna.target_audience
    dna.audience_pain_points = result.get("audience_pain_points", []) or dna.audience_pain_points
    dna.audience_desires = result.get("audience_desires", []) or dna.audience_desires
    if result.get("audience_age_range"):
        dna.audience_age_range = result["audience_age_range"]
    if result.get("audience_gender_split"):
        dna.audience_gender_split = result["audience_gender_split"]
    if result.get("audience_education"):
        dna.audience_education = result["audience_education"]
    if result.get("audience_income"):
        dna.audience_income = result["audience_income"]
    dna.audience_interests = result.get("audience_interests", []) or dna.audience_interests
    if result.get("audience_generation"):
        dna.audience_generation = result["audience_generation"]
    if result.get("buying_motivation"):
        dna.buying_motivation = result["buying_motivation"]


def _update_products(dna, result):
    if result.get("flagship_product"):
        dna.flagship_product = result["flagship_product"]
    if result.get("price_level"):
        dna.price_level = result["price_level"]
    dna.product_categories = result.get("product_categories", []) or dna.product_categories
    if result.get("new_arrival_frequency"):
        dna.new_arrival_frequency = result["new_arrival_frequency"]
    if result.get("sales_cycle_length"):
        dna.sales_cycle_length = result["sales_cycle_length"]
    if result.get("delivery_time"):
        dna.delivery_time = result["delivery_time"]
    if result.get("free_shipping_limit"):
        dna.free_shipping_limit = result["free_shipping_limit"]
    dna.support_channels = result.get("support_channels", []) or dna.support_channels


def _update_local_business(dna, result):
    if result.get("is_local_business") is not None:
        dna.is_local_business = result["is_local_business"]
    if result.get("opening_hours"):
        dna.opening_hours = result["opening_hours"]
    if result.get("has_parking") is not None:
        dna.has_parking = result["has_parking"]
    if result.get("wheelchair_access") is not None:
        dna.wheelchair_access = result["wheelchair_access"]
    if result.get("pet_friendly") is not None:
        dna.pet_friendly = result["pet_friendly"]
    if result.get("reservation_link"):
        dna.reservation_link = result["reservation_link"]
    if result.get("menu_link"):
        dna.menu_link = result["menu_link"]


def _update_content_dna(dna, result):
    dna.content_themes = result.get("content_themes", []) or dna.content_themes
    dna.industry_topics = result.get("industry_topics", []) or dna.industry_topics
    dna.tone_formal_casual = result.get("tone_formal_casual", 50)
    dna.tone_serious_playful = result.get("tone_serious_playful", 50)
    dna.tone_respectful_irreverent = result.get("tone_respectful_irreverent", 50)
    dna.tone_matter_of_fact_enthusiastic = result.get("tone_matter_of_fact_enthusiastic", 50)
    dna.preferred_words = result.get("preferred_words", []) or dna.preferred_words
    dna.avoided_words = result.get("avoided_words", []) or dna.avoided_words
    dna.competitors = result.get("competitors", []) or dna.competitors


def _update_ai_config(dna, result):
    if result.get("ai_safety_level"):
        dna.ai_safety_level = result["ai_safety_level"]
    if result.get("ai_creativity_temp"):
        dna.ai_creativity_temp = result["ai_creativity_temp"]
    if result.get("ai_post_length_pref"):
        dna.ai_post_length_pref = result["ai_post_length_pref"]
    if result.get("ai_emoji_density"):
        dna.ai_emoji_density = result["ai_emoji_density"]
    if result.get("ai_language_variant"):
        dna.ai_language_variant = result["ai_language_variant"]
    dna.ai_negative_prompts = result.get("ai_negative_prompts", []) or dna.ai_negative_prompts


@shared_task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    queue="ai_jobs",
    autoretry_for=(AIRateLimitError,),
    retry_backoff=True,
    retry_backoff_max=600,
)
def generate_personas_task(self, job_id: str) -> dict:
    """
    Generate personas for a company.

    Args:
        job_id: UUID of the AIJob

    Returns:
        Dict with created persona IDs
    """
    try:
        job = AIJob.objects.select_related("company", "company__dna").get(id=job_id)
    except AIJob.DoesNotExist:
        logger.error(f"Job {job_id} not found")
        return {"error": "Job not found"}

    job.celery_task_id = self.request.id
    job.mark_processing()
    job.update_progress(5, "Starting persona generation")

    try:
        company = job.company

        # Check if company has DNA
        try:
            dna = company.dna
        except Exception:
            job.mark_failed("Company DNA not found. Run DNA scraping first.")
            return {"error": "Company DNA not found"}

        job.update_progress(10, "Preparing company context")

        # Build company_dna dict
        company_dna = {
            "name": company.name,
            "industry": company.industry,
            "mission": dna.mission,
            "vision": dna.vision,
            "values": dna.values,
            "target_audience": dna.target_audience,
            "usp": dna.usp,
            "tone_formal_casual": dna.tone_formal_casual,
            "tone_serious_playful": dna.tone_serious_playful,
            "content_themes": dna.content_themes,
        }

        count = job.input_data.get("count", 6)
        job.update_progress(20, "Generating personas with AI")
        personas_data = generate_personas(company_dna=company_dna, count=count)

        job.update_progress(70, "Creating persona profiles")

        # Create Persona objects with all fields
        from apps.personas.models import Persona, PersonaStatus

        created_personas = []
        with transaction.atomic():
            for i, p in enumerate(personas_data):
                progress_per_persona = 25 // max(len(personas_data), 1)
                job.update_progress(70 + (i * progress_per_persona), f'Creating persona: {p.get("name", "Unknown")}')

                persona = Persona.objects.create(
                    company=company,
                    # Basic Info
                    name=p.get("name", f"Persona {i + 1}"),
                    nickname=p.get("nickname", ""),
                    bio=p.get("bio", ""),
                    avatar_url=p.get("avatar_url", ""),
                    # Identity
                    job_title_public=p.get("job_title_public", ""),
                    job_title_internal=p.get("job_title_internal", ""),
                    age=p.get("age"),
                    gender=p.get("gender", ""),
                    location=p.get("location", ""),
                    education_level=p.get("education_level", ""),
                    alma_mater=p.get("alma_mater", ""),
                    years_experience=p.get("years_experience"),
                    origin_story=p.get("origin_story", ""),
                    current_state=p.get("current_state", ""),
                    # Psychology
                    archetype=p.get("archetype", "creator"),
                    mbti=p.get("mbti", "ENFJ"),
                    enneagram_type=p.get("enneagram_type", ""),
                    big_five_traits=p.get("big_five_traits", {}),
                    archetype_mix=p.get("archetype_mix", {}),
                    values=p.get("values", []),
                    core_values=p.get("core_values", []),
                    frustrations=p.get("frustrations", []),
                    pet_peeves=p.get("pet_peeves", []),
                    motivators=p.get("motivators", []),
                    optimism_level=p.get("optimism_level"),
                    risk_tolerance=p.get("risk_tolerance"),
                    # Writing Style
                    vocabulary_level=p.get("vocabulary_level", "professional"),
                    sentence_style=p.get("sentence_style", "mixed"),
                    humor_level=p.get("humor_level", 50),
                    formality_level=p.get("formality_level", 50),
                    complexity_level=p.get("complexity_level", ""),
                    sentence_length_pref=p.get("sentence_length_pref", ""),
                    vocabulary_type=p.get("vocabulary_type", ""),
                    active_passive_ratio=p.get("active_passive_ratio"),
                    perspective=p.get("perspective", ""),
                    swear_words_frequency=p.get("swear_words_frequency"),
                    buzzword_usage=p.get("buzzword_usage"),
                    metaphor_density=p.get("metaphor_density"),
                    uses_rhetorical_questions=p.get("uses_rhetorical_questions", False),
                    uses_fillers=p.get("uses_fillers", False),
                    humor_style=p.get("humor_style", ""),
                    cultural_references=p.get("cultural_references", []),
                    catchphrases=p.get("catchphrases", []),
                    # Formatting
                    signature_phrases=p.get("signature_phrases", []),
                    emoji_usage=p.get("emoji_usage", "minimal"),
                    emoji_frequency=p.get("emoji_frequency"),
                    emoji_selection_logic=p.get("emoji_selection_logic", ""),
                    capitalization_style=p.get("capitalization_style", ""),
                    punctuation_style=p.get("punctuation_style", ""),
                    bullet_points_usage=p.get("bullet_points_usage", ""),
                    paragraph_structure=p.get("paragraph_structure", ""),
                    link_presentation=p.get("link_presentation", ""),
                    hashtag_style=p.get("hashtag_style", ""),
                    visual_hooks=p.get("visual_hooks", []),
                    # Expertise
                    expertise_topics=p.get("expertise_topics", []),
                    content_angles=p.get("content_angles", []),
                    primary_niche=p.get("primary_niche", ""),
                    secondary_topics=p.get("secondary_topics", []),
                    authority_level=p.get("authority_level", ""),
                    knowledge_gaps=p.get("knowledge_gaps", []),
                    contrarian_opinions=p.get("contrarian_opinions", []),
                    favorite_tools=p.get("favorite_tools", []),
                    teaching_style=p.get("teaching_style", ""),
                    data_orientation=p.get("data_orientation"),
                    # Social Behavior
                    reply_style=p.get("reply_style", ""),
                    cta_style=p.get("cta_style", ""),
                    praise_style=p.get("praise_style", ""),
                    criticism_style=p.get("criticism_style", ""),
                    uses_engagement_baiting=p.get("uses_engagement_baiting", False),
                    community_role=p.get("community_role", ""),
                    # Narrative
                    story_structure=p.get("story_structure", ""),
                    emotional_arc=p.get("emotional_arc", ""),
                    focus_on=p.get("focus_on", ""),
                    opening_hooks=p.get("opening_hooks", []),
                    sign_offs=p.get("sign_offs", []),
                    # Lifestyle
                    work_habits=p.get("work_habits", ""),
                    hobbies=p.get("hobbies", []),
                    favorite_media=p.get("favorite_media", []),
                    family_status_mentions=p.get("family_status_mentions", ""),
                    dietary_prefs=p.get("dietary_prefs", ""),
                    travel_style=p.get("travel_style", ""),
                    # Visual
                    visual_style=p.get("visual_style", ""),
                    color_palette=p.get("color_palette", []),
                    # AI Config
                    ai_instruction_strength=p.get("ai_instruction_strength", "medium"),
                    ai_consistency_check=p.get("ai_consistency_check", True),
                    ai_hallucination_brake=p.get("ai_hallucination_brake", "medium"),
                    ai_reference_texts=p.get("ai_reference_texts", []),
                    ai_do_not_say=p.get("ai_do_not_say", []),
                    # Meta
                    is_ai_generated=True,
                    generation_model="gemini",
                    status=PersonaStatus.DRAFT,
                )
                created_personas.append(str(persona.id))

        output = {
            "persona_ids": created_personas,
            "count": len(created_personas),
        }

        job.update_progress(100, "Personas created successfully")
        job.mark_completed(output)
        logger.info(f"Job {job_id} completed: {len(created_personas)} personas created for {company.name}")
        return output

    except Exception as e:
        _handle_task_error(job, e, self)


@shared_task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    queue="ai_jobs",
    autoretry_for=(AIRateLimitError,),
    retry_backoff=True,
    retry_backoff_max=600,
)
def generate_topics_task(self, job_id: str) -> dict:
    """
    Generate topics for a persona.

    Args:
        job_id: UUID of the AIJob

    Returns:
        Dict with created topic IDs
    """
    try:
        job = AIJob.objects.select_related("company", "company__dna").get(id=job_id)
    except AIJob.DoesNotExist:
        logger.error(f"Job {job_id} not found")
        return {"error": "Job not found"}

    job.celery_task_id = self.request.id
    job.mark_processing()
    job.update_progress(5, "Starting topic generation")

    try:
        company = job.company
        persona_id = job.input_data.get("persona_id")
        month_str = job.input_data.get("month")  # e.g., "2025-01"
        count = job.input_data.get("count", 4)

        job.update_progress(10, "Loading persona and company data")

        # Get persona
        from apps.personas.models import Persona

        try:
            persona = Persona.objects.get(id=persona_id, company=company)
        except Persona.DoesNotExist:
            job.mark_failed("Persona not found")
            return {"error": "Persona not found"}

        # Get DNA
        try:
            dna = company.dna
        except Exception:
            job.mark_failed("Company DNA not found")
            return {"error": "Company DNA not found"}

        job.update_progress(20, "Preparing generation context")

        # Build dicts
        company_dna = {
            "industry": company.industry,
            "target_audience": dna.target_audience,
            "values": dna.values,
            "content_themes": dna.content_themes,
        }

        persona_dict = {
            "name": persona.name,
            "archetype": persona.archetype,
            "expertise_topics": persona.expertise_topics,
            "vocabulary_level": persona.vocabulary_level,
            "sentence_style": persona.sentence_style,
            "content_angles": persona.content_angles,
        }

        # Parse month
        from datetime import datetime

        try:
            month_date = datetime.strptime(month_str, "%Y-%m").date().replace(day=1)
            month_display = month_date.strftime("%B %Y")
        except (ValueError, TypeError):
            month_date = timezone.now().date().replace(day=1)
            month_display = month_date.strftime("%B %Y")

        job.update_progress(30, "Generating topics with AI")

        topics_data = generate_topics(
            company_dna=company_dna,
            persona=persona_dict,
            month=month_display,
            count=count,
        )

        job.update_progress(75, "Creating topic entries")

        # Create Topic objects
        from apps.content.models import ContentStatus, Topic

        created_topics = []
        with transaction.atomic():
            for i, t in enumerate(topics_data):
                progress_per_topic = 20 // max(len(topics_data), 1)
                job.update_progress(75 + (i * progress_per_topic), f'Creating topic: {t.get("title", "")[:50]}')

                topic = Topic.objects.create(
                    company=company,
                    persona=persona,
                    title=t["title"],
                    description=t.get("description", ""),
                    keywords=t.get("keywords", []),
                    month=month_date,
                    status=ContentStatus.PENDING_APPROVAL,
                    is_ai_generated=True,
                )
                created_topics.append(str(topic.id))

        output = {
            "topic_ids": created_topics,
            "count": len(created_topics),
            "month": month_str,
            "persona_id": str(persona_id),
        }

        job.update_progress(100, "Topics created successfully")
        job.mark_completed(output)
        logger.info(f"Job {job_id} completed: {len(created_topics)} topics created for {persona.name}")
        return output

    except Exception as e:
        _handle_task_error(job, e, self)


@shared_task(
    bind=True,
    max_retries=3,
    default_retry_delay=120,
    queue="ai_jobs",
    autoretry_for=(AIRateLimitError,),
    retry_backoff=True,
    retry_backoff_max=600,
    time_limit=600,  # 10 minute hard limit for blog posts
    soft_time_limit=540,  # 9 minute soft limit
)
def generate_blogpost_task(self, job_id: str) -> dict:
    """
    Generate a blog post from a topic.

    Args:
        job_id: UUID of the AIJob

    Returns:
        Dict with created blog post ID
    """
    try:
        job = AIJob.objects.select_related("company", "company__dna").get(id=job_id)
    except AIJob.DoesNotExist:
        logger.error(f"Job {job_id} not found")
        return {"error": "Job not found"}

    job.celery_task_id = self.request.id
    job.mark_processing()
    job.update_progress(5, "Starting blog post generation")

    try:
        company = job.company
        topic_id = job.input_data.get("topic_id")

        job.update_progress(10, "Loading topic and persona data")

        # Get topic
        from apps.content.models import BlogPost, ContentStatus, Topic

        try:
            topic = Topic.objects.select_related("persona").get(id=topic_id, company=company)
        except Topic.DoesNotExist:
            job.mark_failed("Topic not found")
            return {"error": "Topic not found"}

        persona = topic.persona

        # Get DNA
        try:
            dna = company.dna
        except Exception:
            job.mark_failed("Company DNA not found")
            return {"error": "Company DNA not found"}

        job.update_progress(15, "Preparing generation context")

        # Build dicts
        topic_dict = {
            "title": topic.title,
            "description": topic.description,
            "keywords": topic.keywords,
        }

        persona_dict = {
            "name": persona.name,
            "bio": persona.bio,
            "archetype": persona.archetype,
            "expertise_topics": persona.expertise_topics,
            "vocabulary_level": persona.vocabulary_level,
            "sentence_style": persona.sentence_style,
            "formality_level": persona.formality_level,
            "humor_level": persona.humor_level,
            "signature_phrases": persona.signature_phrases,
        }

        company_dna = {
            "industry": company.industry,
            "mission": dna.mission,
            "values": dna.values,
            "tone_formal_casual": dna.tone_formal_casual,
            "tone_serious_playful": dna.tone_serious_playful,
        }

        job.update_progress(25, "Generating blog content with AI")

        result = generate_blogpost(
            topic=topic_dict,
            persona=persona_dict,
            company_dna=company_dna,
        )

        job.update_progress(85, "Creating blog post entry")

        # Create BlogPost
        with transaction.atomic():
            blog_post = BlogPost.objects.create(
                company=company,
                topic=topic,
                persona=persona,
                title=result.get("title", topic.title),
                content=result.get("content", ""),
                excerpt=result.get("excerpt", ""),
                meta_title=result.get("meta_title", ""),
                meta_description=result.get("meta_description", ""),
                keywords=result.get("keywords", topic.keywords),
                featured_image_prompt=result.get("featured_image_prompt", ""),
                status=ContentStatus.PENDING_APPROVAL,
                generation_model="gemini",
            )

        output = {
            "blog_post_id": str(blog_post.id),
            "title": blog_post.title,
            "word_count": blog_post.word_count,
        }

        # Record usage for billing
        from apps.billing.services import record_ai_usage, record_post_generated

        record_post_generated(organization=company.organization)
        record_ai_usage(
            organization=company.organization,
            requests=1,
            tokens=job.tokens_used or 0,
        )

        job.update_progress(100, "Blog post created successfully")
        job.mark_completed(output)
        logger.info(f"Job {job_id} completed: Blog post created - {blog_post.title}")
        return output

    except Exception as e:
        _handle_task_error(job, e, self)


@shared_task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    queue="ai_jobs",
    autoretry_for=(AIRateLimitError,),
    retry_backoff=True,
    retry_backoff_max=600,
)
def generate_social_posts_task(self, job_id: str) -> dict:
    """
    Generate social posts from a blog post.

    Args:
        job_id: UUID of the AIJob

    Returns:
        Dict with created social post IDs
    """
    try:
        job = AIJob.objects.select_related("company", "company__dna").get(id=job_id)
    except AIJob.DoesNotExist:
        logger.error(f"Job {job_id} not found")
        return {"error": "Job not found"}

    job.celery_task_id = self.request.id
    job.mark_processing()
    job.update_progress(5, "Starting social post generation")

    try:
        company = job.company
        blog_post_id = job.input_data.get("blog_post_id")
        platforms = job.input_data.get("platforms", ["facebook", "instagram", "linkedin"])

        job.update_progress(10, "Loading blog post data")

        # Get blog post
        from apps.content.models import BlogPost, ContentStatus, SocialPost

        try:
            blog_post = BlogPost.objects.select_related("persona").get(id=blog_post_id, company=company)
        except BlogPost.DoesNotExist:
            job.mark_failed("Blog post not found")
            return {"error": "Blog post not found"}

        persona = blog_post.persona

        # Get DNA
        try:
            dna = company.dna
        except Exception:
            job.mark_failed("Company DNA not found")
            return {"error": "Company DNA not found"}

        job.update_progress(15, "Preparing generation context")

        # Build dicts
        blog_post_dict = {
            "title": blog_post.title,
            "content": blog_post.content,
            "excerpt": blog_post.excerpt,
        }

        persona_dict = {
            "name": persona.name,
            "emoji_usage": persona.emoji_usage,
            "signature_phrases": persona.signature_phrases,
        }

        company_dna = {
            "hashtags": dna.hashtags,
            "tone_formal_casual": dna.tone_formal_casual,
        }

        job.update_progress(20, f"Generating posts for {len(platforms)} platforms")

        posts_data = generate_social_posts(
            blog_post=blog_post_dict,
            persona=persona_dict,
            company_dna=company_dna,
            platforms=platforms,
        )

        job.update_progress(70, "Creating social post entries")

        # Create SocialPost objects
        created_posts = []
        with transaction.atomic():
            for i, p in enumerate(posts_data):
                progress_per_post = 25 // max(len(posts_data), 1)
                job.update_progress(70 + (i * progress_per_post), f'Creating {p["platform"]} post')

                social_post = SocialPost.objects.create(
                    company=company,
                    blog_post=blog_post,
                    platform=p["platform"],
                    content=p["content"],
                    hashtags=p.get("hashtags", []),
                    call_to_action=p.get("call_to_action", ""),
                    image_prompt=p.get("image_prompt", ""),
                    character_count=p.get("character_count", len(p["content"])),
                    status=ContentStatus.PENDING_APPROVAL,
                    generation_model="gemini",
                )
                created_posts.append(
                    {
                        "id": str(social_post.id),
                        "platform": social_post.platform,
                    }
                )

        output = {
            "social_post_ids": [p["id"] for p in created_posts],
            "posts": created_posts,
            "count": len(created_posts),
        }

        job.update_progress(100, "Social posts created successfully")
        job.mark_completed(output)
        logger.info(f"Job {job_id} completed: {len(created_posts)} social posts created")
        return output

    except Exception as e:
        _handle_task_error(job, e, self)


# =============================================================================
# REGENERATION TASKS
# =============================================================================


@shared_task(
    bind=True,
    max_retries=3,
    default_retry_delay=120,
    queue="ai_jobs",
    autoretry_for=(AIRateLimitError,),
    retry_backoff=True,
    retry_backoff_max=600,
    time_limit=600,
    soft_time_limit=540,
)
def regenerate_blogpost_task(self, job_id: str) -> dict:
    """
    Regenerate a blog post with optional feedback.

    This task updates an existing blog post with new AI-generated content.
    It respects feedback and preserve flags from input_data.

    Args:
        job_id: UUID of the AIJob

    Returns:
        Dict with regenerated blog post ID
    """
    try:
        job = AIJob.objects.select_related("company", "company__dna").get(id=job_id)
    except AIJob.DoesNotExist:
        logger.error(f"Job {job_id} not found")
        return {"error": "Job not found"}

    job.celery_task_id = self.request.id
    job.mark_processing()
    job.update_progress(5, "Starting blog post regeneration")

    try:
        company = job.company
        blog_post_id = job.input_data.get("blog_post_id")
        feedback = job.input_data.get("feedback", "")
        preserve_title = job.input_data.get("preserve_title", False)
        preserve_excerpt = job.input_data.get("preserve_excerpt", False)

        job.update_progress(10, "Loading existing blog post")

        # Get blog post
        from apps.content.models import BlogPost, ContentStatus

        try:
            blog_post = BlogPost.objects.select_related("topic", "persona").get(id=blog_post_id, company=company)
        except BlogPost.DoesNotExist:
            job.mark_failed("Blog post not found")
            return {"error": "Blog post not found"}

        topic = blog_post.topic
        persona = blog_post.persona

        # Get DNA
        try:
            dna = company.dna
        except Exception:
            job.mark_failed("Company DNA not found")
            return {"error": "Company DNA not found"}

        job.update_progress(15, "Preparing regeneration context")

        # Build dicts
        topic_dict = {
            "title": topic.title,
            "description": topic.description,
            "keywords": topic.keywords,
        }

        persona_dict = {
            "name": persona.name,
            "bio": persona.bio,
            "archetype": persona.archetype,
            "expertise_topics": persona.expertise_topics,
            "vocabulary_level": persona.vocabulary_level,
            "sentence_style": persona.sentence_style,
            "formality_level": persona.formality_level,
            "humor_level": persona.humor_level,
            "signature_phrases": persona.signature_phrases,
        }

        company_dna = {
            "industry": company.industry,
            "mission": dna.mission,
            "values": dna.values,
            "tone_formal_casual": dna.tone_formal_casual,
            "tone_serious_playful": dna.tone_serious_playful,
        }

        # Include feedback in generation if provided
        if feedback:
            topic_dict["regeneration_feedback"] = feedback

        job.update_progress(25, "Regenerating blog content with AI")

        result = generate_blogpost(
            topic=topic_dict,
            persona=persona_dict,
            company_dna=company_dna,
        )

        job.update_progress(80, "Updating blog post entry")

        # Update existing blog post instead of creating new one
        with transaction.atomic():
            # Update fields
            if not preserve_title:
                blog_post.title = result.get("title", blog_post.title)
            blog_post.content = result.get("content", blog_post.content)
            if not preserve_excerpt:
                blog_post.excerpt = result.get("excerpt", blog_post.excerpt)
            blog_post.meta_title = result.get("meta_title", blog_post.meta_title)
            blog_post.meta_description = result.get("meta_description", blog_post.meta_description)
            blog_post.keywords = result.get("keywords", blog_post.keywords)
            blog_post.featured_image_prompt = result.get("featured_image_prompt", blog_post.featured_image_prompt)
            blog_post.status = ContentStatus.PENDING_APPROVAL
            blog_post.generation_model = "gemini"
            blog_post.save()

            job.update_progress(90, "Creating content version")

            # Create version for regeneration
            from apps.content.models import ContentVersion

            last_version = (
                ContentVersion.objects.filter(content_type="blog_post", content_id=blog_post.id)
                .order_by("-version_number")
                .first()
            )

            version_number = 1 if not last_version else last_version.version_number + 1

            ContentVersion.objects.create(
                content_type="blog_post",
                content_id=blog_post.id,
                version_number=version_number,
                content_snapshot={
                    "title": blog_post.title,
                    "content": blog_post.content,
                    "excerpt": blog_post.excerpt,
                },
                changed_by=job.created_by,
                change_reason=f'AI regeneration{": " + feedback[:100] if feedback else ""}',
                is_ai_generated=True,
            )

        output = {
            "blog_post_id": str(blog_post.id),
            "title": blog_post.title,
            "word_count": blog_post.word_count,
            "regenerated": True,
        }

        job.update_progress(100, "Blog post regenerated successfully")
        job.mark_completed(output)
        logger.info(f"Job {job_id} completed: Blog post regenerated - {blog_post.title}")
        return output

    except Exception as e:
        _handle_task_error(job, e, self)


# =============================================================================
# HELPER TASKS
# =============================================================================


@shared_task(queue="quick")
def cancel_job_task(job_id: str) -> dict:
    """
    Cancel a pending or processing job.

    Args:
        job_id: UUID of the AIJob to cancel

    Returns:
        Dict with cancellation status
    """
    try:
        job = AIJob.objects.get(id=job_id)
    except AIJob.DoesNotExist:
        return {"error": "Job not found", "cancelled": False}

    if job.is_finished:
        return {"error": "Job already finished", "cancelled": False}

    # Try to revoke Celery task
    if job.celery_task_id:
        from config.celery import app

        app.control.revoke(job.celery_task_id, terminate=True)

    job.mark_cancelled()
    logger.info(f"Job {job_id} cancelled")

    return {"cancelled": True, "job_id": str(job_id)}
