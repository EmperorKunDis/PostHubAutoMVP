"""
Factory Boy factories for PostHub tests.

Factories generate test data for models, making tests more readable and maintainable.
"""

from datetime import timedelta

from django.utils import timezone

import factory
from factory.django import DjangoModelFactory

from apps.companies.models import Company, CompanyDNA, CompanyStatus, OnboardingStep
from apps.content.models import BlogPost, ContentStatus, SocialPlatform, SocialPost, Topic
from apps.organizations.models import Organization, SubscriptionPlan, SubscriptionStatus
from apps.personas.models import JungArchetype, Persona, PersonaStatus
from apps.users.models import User, UserRole

# =============================================================================
# USER FACTORIES
# =============================================================================


class UserFactory(DjangoModelFactory):
    """Factory for User model."""

    class Meta:
        model = User

    email = factory.Sequence(lambda n: f"user{n}@example.com")
    first_name = factory.Faker("first_name")
    last_name = factory.Faker("last_name")
    role = UserRole.SUPERVISOR
    is_active = True
    is_staff = False

    @factory.post_generation
    def password(self, create, extracted, **kwargs):
        """Set password after creation."""
        password = extracted or "testpass123"
        self.set_password(password)
        if create:
            self.save()


class AdminUserFactory(UserFactory):
    """Factory for admin users."""

    role = UserRole.ADMIN
    is_staff = True


class ManagerUserFactory(UserFactory):
    """Factory for manager users."""

    role = UserRole.MANAGER


class MarketerUserFactory(UserFactory):
    """Factory for marketer users."""

    role = UserRole.MARKETER
    manager = factory.SubFactory(ManagerUserFactory)


class SupervisorUserFactory(UserFactory):
    """Factory for supervisor users with organization."""

    role = UserRole.SUPERVISOR


# =============================================================================
# ORGANIZATION FACTORIES
# =============================================================================


class OrganizationFactory(DjangoModelFactory):
    """Factory for Organization model."""

    class Meta:
        model = Organization

    owner = factory.SubFactory(SupervisorUserFactory)
    name = factory.Faker("company")
    slug = factory.Sequence(lambda n: f"org-{n}")

    subscription_status = SubscriptionStatus.ACTIVE
    subscription_plan = SubscriptionPlan.BASIC
    max_companies = 1
    extra_companies_addon = 0

    stripe_customer_id = factory.Sequence(lambda n: f"cus_test_{n}")
    stripe_subscription_id = factory.Sequence(lambda n: f"sub_test_{n}")

    posts_this_month = 0


class TrialOrganizationFactory(OrganizationFactory):
    """Factory for trial organizations."""

    subscription_status = SubscriptionStatus.TRIALING
    subscription_plan = SubscriptionPlan.TRIAL
    max_companies = 1
    trial_started_at = factory.LazyFunction(timezone.now)
    trial_ends_at = factory.LazyFunction(lambda: timezone.now() + timedelta(days=14))


class ProOrganizationFactory(OrganizationFactory):
    """Factory for pro plan organizations."""

    subscription_plan = SubscriptionPlan.PRO
    max_companies = 2


class UltimateOrganizationFactory(OrganizationFactory):
    """Factory for ultimate plan organizations."""

    subscription_plan = SubscriptionPlan.ULTIMATE
    max_companies = 3


# =============================================================================
# COMPANY FACTORIES
# =============================================================================


class CompanyFactory(DjangoModelFactory):
    """Factory for Company model."""

    class Meta:
        model = Company

    organization = factory.SubFactory(OrganizationFactory)
    name = factory.Faker("company")
    slug = factory.Sequence(lambda n: f"company-{n}")
    status = CompanyStatus.DRAFT

    website = factory.Faker("url")
    industry = factory.Faker("bs")
    description = factory.Faker("paragraph")

    city = factory.Faker("city")
    country = "Czech Republic"

    default_language = "cs"
    timezone = "Europe/Prague"

    onboarding_completed = False
    onboarding_step = OnboardingStep.COMPANY_SEARCH


class ActiveCompanyFactory(CompanyFactory):
    """Factory for active companies."""

    status = CompanyStatus.ACTIVE
    onboarding_completed = True
    onboarding_step = OnboardingStep.COMPLETED


class CompanyDNAFactory(DjangoModelFactory):
    """Factory for CompanyDNA model."""

    class Meta:
        model = CompanyDNA

    company = factory.SubFactory(CompanyFactory)

    mission = factory.Faker("paragraph")
    vision = factory.Faker("paragraph")
    values = ["innovation", "quality", "trust"]
    usp = factory.Faker("sentence")
    tagline = factory.Faker("catch_phrase")

    target_audience = factory.Faker("paragraph")
    audience_pain_points = ["high costs", "complexity", "slow service"]
    audience_desires = ["efficiency", "reliability", "growth"]

    tone_formal_casual = 50
    tone_serious_playful = 50
    tone_respectful_irreverent = 50
    tone_matter_of_fact_enthusiastic = 60

    preferred_words = ["innovative", "reliable", "expert"]
    avoided_words = ["cheap", "basic", "simple"]

    content_themes = ["industry insights", "best practices", "case studies"]
    industry_topics = ["technology", "business", "innovation"]
    hashtags = ["posthub", "contentmarketing", "socialmedia"]

    primary_color = "#3B82F6"
    secondary_color = "#1E40AF"
    accent_color = "#F59E0B"


# =============================================================================
# PERSONA FACTORIES
# =============================================================================


class PersonaFactory(DjangoModelFactory):
    """Factory for Persona model."""

    class Meta:
        model = Persona

    company = factory.SubFactory(CompanyFactory)

    name = factory.Faker("name")
    bio = factory.Faker("paragraph")
    avatar_url = factory.Faker("image_url")

    status = PersonaStatus.DRAFT

    archetype = JungArchetype.SAGE
    mbti = "INTJ"
    values = ["knowledge", "truth", "wisdom"]
    frustrations = ["misinformation", "superficiality"]

    vocabulary_level = "professional"
    sentence_style = "mixed"
    humor_level = 30
    formality_level = 70

    signature_phrases = ["Let me explain...", "The key insight here is..."]
    emoji_usage = "minimal"

    visual_style = "modern"
    color_palette = ["#3B82F6", "#1E40AF", "#F59E0B"]

    expertise_topics = ["technology", "business strategy"]
    content_angles = ["educational", "analytical"]

    is_ai_generated = True
    is_selected = False


class ActivePersonaFactory(PersonaFactory):
    """Factory for active, selected personas."""

    status = PersonaStatus.ACTIVE
    is_selected = True
    selected_at = factory.LazyFunction(timezone.now)


# =============================================================================
# CONTENT FACTORIES
# =============================================================================


class TopicFactory(DjangoModelFactory):
    """Factory for Topic model."""

    class Meta:
        model = Topic

    company = factory.SubFactory(CompanyFactory)
    persona = factory.SubFactory(PersonaFactory)

    title = factory.Faker("sentence", nb_words=4)
    description = factory.Faker("paragraph")
    keywords = ["marketing", "social media", "content"]

    month = factory.LazyFunction(lambda: timezone.now().date().replace(day=1))
    week_number = 1

    status = ContentStatus.DRAFT

    is_ai_generated = True


class ApprovedTopicFactory(TopicFactory):
    """Factory for approved topics."""

    status = ContentStatus.APPROVED
    approved_at = factory.LazyFunction(timezone.now)


class BlogPostFactory(DjangoModelFactory):
    """Factory for BlogPost model."""

    class Meta:
        model = BlogPost

    company = factory.SubFactory(CompanyFactory)
    topic = factory.SubFactory(TopicFactory)
    persona = factory.SubFactory(PersonaFactory)

    title = factory.Faker("sentence", nb_words=4)
    excerpt = factory.Faker("sentence")

    meta_title = factory.Faker("text", max_nb_chars=50)
    meta_description = factory.Faker("text", max_nb_chars=150)
    slug = factory.Sequence(lambda n: f"blog-post-{n}")
    keywords = ["technology", "innovation", "business"]

    status = ContentStatus.DRAFT

    word_count = 500
    reading_time_minutes = 3

    @factory.lazy_attribute
    def content(self):
        """Generate fake blog content."""
        return "\n\n".join(
            [
                "# " + self.title,
                "Introduction paragraph that explains what this blog post is about.",
                "## Main Point 1",
                "Detailed explanation of the first main point with examples.",
                "## Main Point 2",
                "Detailed explanation of the second main point with examples.",
                "## Conclusion",
                "Summary of key takeaways and call to action.",
            ]
        )


class ApprovedBlogPostFactory(BlogPostFactory):
    """Factory for approved blog posts."""

    status = ContentStatus.APPROVED
    approved_at = factory.LazyFunction(timezone.now)


class SocialPostFactory(DjangoModelFactory):
    """Factory for SocialPost model."""

    class Meta:
        model = SocialPost

    company = factory.SubFactory(CompanyFactory)
    blog_post = factory.SubFactory(BlogPostFactory)

    platform = SocialPlatform.FACEBOOK

    content = factory.Faker("text", max_nb_chars=280)
    hashtags = ["posthub", "socialmedia", "marketing"]
    call_to_action = "Click the link to learn more!"

    character_count = 150

    status = ContentStatus.DRAFT

    scheduled_at = factory.LazyFunction(lambda: timezone.now() + timedelta(days=1))


class InstagramPostFactory(SocialPostFactory):
    """Factory for Instagram posts."""

    platform = SocialPlatform.INSTAGRAM
    content = factory.Faker("text", max_nb_chars=500)


class LinkedInPostFactory(SocialPostFactory):
    """Factory for LinkedIn posts."""

    platform = SocialPlatform.LINKEDIN
    content = factory.Faker("text", max_nb_chars=1000)


class TwitterPostFactory(SocialPostFactory):
    """Factory for Twitter posts."""

    platform = SocialPlatform.TWITTER
    content = factory.Faker("text", max_nb_chars=280)
