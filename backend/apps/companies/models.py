"""
Company model for PostHub.

Company = Individual business under Organization.
Each company has:
- Company DNA (brand identity)
- Personas (AI-generated authors)
- Content (blog posts, social posts)

IMPORTANT: Persona belongs to COMPANY, not Organization!
"""

from django.contrib.postgres.fields import ArrayField
from django.db import models

from apps.core.models import BaseModel


class CompanyStatus(models.TextChoices):
    """Company status choices."""

    DRAFT = "draft", "Draft"
    ONBOARDING = "onboarding", "Onboarding"
    ACTIVE = "active", "Active"
    PAUSED = "paused", "Paused"


class OnboardingStep(models.TextChoices):
    """Onboarding wizard steps."""

    COMPANY_SEARCH = "company_search", "Company Search"
    COMPANY_INFO = "company_info", "Company Info"
    DNA_REVIEW = "dna_review", "DNA Review"
    PERSONA_GENERATION = "persona_generation", "Persona Generation"
    PERSONA_SELECTION = "persona_selection", "Persona Selection"
    COMPLETED = "completed", "Completed"


class Company(BaseModel):
    """
    Individual business under an Organization.

    This is the content tenant - all content (personas, blog posts, social posts)
    belongs to a company.
    """

    organization = models.ForeignKey("organizations.Organization", on_delete=models.CASCADE, related_name="companies")

    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255)
    status = models.CharField(max_length=20, choices=CompanyStatus.choices, default=CompanyStatus.DRAFT, db_index=True)

    # Company details
    website = models.URLField(blank=True)
    industry = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)

    # Location
    address = models.CharField(max_length=500, blank=True)
    city = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True)

    # Contact
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)

    # Settings
    default_language = models.CharField(max_length=10, default="cs")
    timezone = models.CharField(max_length=50, default="Europe/Prague")

    # Social platforms
    facebook_url = models.URLField(blank=True)
    instagram_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    twitter_url = models.URLField(blank=True)

    # Onboarding
    onboarding_completed = models.BooleanField(default=False)
    onboarding_step = models.CharField(
        max_length=50, choices=OnboardingStep.choices, default=OnboardingStep.COMPANY_SEARCH
    )

    # Google Places data (from search)
    google_place_id = models.CharField(max_length=255, blank=True)

    class Meta:
        db_table = "companies"
        unique_together = ["organization", "slug"]
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["organization", "status"]),
            models.Index(fields=["organization", "created_at"]),
        ]

    def __str__(self):
        return self.name

    @property
    def personas_count(self) -> int:
        """Number of active personas."""
        return self.personas.filter(status="active").count()

    def can_add_persona(self) -> bool:
        """Check if company can add another persona."""
        max_personas = self.organization.max_personas_per_company
        return self.personas_count < max_personas


class CompanyDNA(BaseModel):
    """
    Brand identity and AI instructions for a company.

    This is the "DNA" that defines the company's voice, style,
    and content preferences.
    """

    company = models.OneToOneField(Company, on_delete=models.CASCADE, related_name="dna")

    # ========== BRAND IDENTITY (Original) ==========
    mission = models.TextField(blank=True, help_text="Company mission statement")
    vision = models.TextField(blank=True, help_text="Company vision")
    values = ArrayField(models.CharField(max_length=100), default=list, blank=True, help_text="Core company values")
    usp = models.TextField(blank=True, help_text="Unique Selling Proposition")
    tagline = models.CharField(max_length=255, blank=True)

    # ========== BRAND IDENTITY (Extended) ==========
    logo_url_primary = models.URLField(blank=True, help_text="Primary logo URL")
    logo_url_icon = models.URLField(blank=True, help_text="Icon/favicon URL")
    logo_url_inverted = models.URLField(blank=True, help_text="Inverted/white logo URL")
    background_color = models.CharField(max_length=7, blank=True, help_text="Background hex color")
    font_primary = models.CharField(max_length=100, blank=True, help_text="Primary font family")
    font_secondary = models.CharField(max_length=100, blank=True, help_text="Secondary font family")
    emoji_style = ArrayField(
        models.CharField(max_length=50), default=list, blank=True, help_text="Preferred emoji styles"
    )
    forbidden_words = ArrayField(
        models.CharField(max_length=50), default=list, blank=True, help_text="Words never to use"
    )
    media_kit_url = models.URLField(blank=True, help_text="Media kit download URL")

    # ========== BUSINESS FACTS ==========
    founded_year = models.IntegerField(null=True, blank=True, help_text="Year company was founded")
    employee_count = models.CharField(max_length=50, blank=True, help_text="Employee count range (e.g., 50-100)")
    revenue_range = models.CharField(max_length=50, blank=True, help_text="Revenue range (e.g., $1M-$5M)")
    operating_markets = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Countries/regions of operation"
    )
    business_type = models.CharField(max_length=20, blank=True, help_text="B2B, B2C, B2G, D2C, or combination")
    business_model = models.CharField(
        max_length=50, blank=True, help_text="SaaS, E-commerce, Agency, Marketplace, etc."
    )
    key_partners = ArrayField(
        models.CharField(max_length=255), default=list, blank=True, help_text="Key business partners"
    )
    legal_name = models.CharField(max_length=255, blank=True, help_text="Legal company name")
    tax_id = models.CharField(max_length=50, blank=True, help_text="VAT/Tax ID")
    stock_symbol = models.CharField(max_length=20, blank=True, help_text="Stock ticker symbol")

    # ========== TARGET AUDIENCE (Original) ==========
    target_audience = models.TextField(blank=True, help_text="Description of target audience")
    audience_pain_points = ArrayField(
        models.CharField(max_length=255), default=list, blank=True, help_text="Customer pain points"
    )
    audience_desires = ArrayField(
        models.CharField(max_length=255), default=list, blank=True, help_text="Customer desires/goals"
    )

    # ========== AUDIENCE DETAIL (Extended) ==========
    audience_age_range = models.CharField(max_length=50, blank=True, help_text="Target age range (e.g., 25-45)")
    audience_gender_split = models.CharField(
        max_length=50, blank=True, help_text="Gender distribution (e.g., 60% female)"
    )
    audience_education = models.CharField(max_length=100, blank=True, help_text="Typical education level")
    audience_income = models.CharField(max_length=100, blank=True, help_text="Income bracket")
    audience_interests = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Audience interests/hobbies"
    )
    audience_generation = models.CharField(max_length=50, blank=True, help_text="Gen Z, Millennial, Gen X, etc.")
    buying_motivation = models.CharField(max_length=255, blank=True, help_text="Primary buying motivation")

    # ========== TONE OF VOICE (Original) ==========
    tone_formal_casual = models.IntegerField(default=50, help_text="0=Very Formal, 100=Very Casual")
    tone_serious_playful = models.IntegerField(default=50, help_text="0=Very Serious, 100=Very Playful")
    tone_respectful_irreverent = models.IntegerField(default=50, help_text="0=Respectful, 100=Irreverent")
    tone_matter_of_fact_enthusiastic = models.IntegerField(default=50, help_text="0=Matter of Fact, 100=Enthusiastic")

    # ========== LANGUAGE PREFERENCES (Original) ==========
    preferred_words = ArrayField(
        models.CharField(max_length=50), default=list, blank=True, help_text="Words to use frequently"
    )
    avoided_words = ArrayField(models.CharField(max_length=50), default=list, blank=True, help_text="Words to avoid")

    # ========== CONTENT TOPICS (Original) ==========
    content_themes = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Main content themes/topics"
    )
    industry_topics = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Industry-specific topics"
    )
    hashtags = ArrayField(models.CharField(max_length=50), default=list, blank=True, help_text="Brand hashtags")

    # ========== VISUAL IDENTITY (Original) ==========
    primary_color = models.CharField(max_length=7, blank=True, help_text="Hex color")
    secondary_color = models.CharField(max_length=7, blank=True)
    accent_color = models.CharField(max_length=7, blank=True)
    logo_url = models.URLField(blank=True)
    brand_fonts = ArrayField(models.CharField(max_length=100), default=list, blank=True)

    # ========== SOCIAL MEDIA INTELLIGENCE ==========
    best_platform = models.CharField(max_length=50, blank=True, help_text="Best performing social platform")
    posting_frequency = models.CharField(max_length=50, blank=True, help_text="How often they post (e.g., daily)")
    preferred_format = models.CharField(
        max_length=50, blank=True, help_text="Preferred content format (video, carousel)"
    )
    avg_engagement_rate = models.FloatField(null=True, blank=True, help_text="Average engagement rate %")
    top_hashtags = ArrayField(models.CharField(max_length=50), default=list, blank=True, help_text="Most used hashtags")
    influencer_mentions = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Influencers who mention brand"
    )
    branded_hashtag = models.CharField(max_length=50, blank=True, help_text="Main branded hashtag")
    community_size_total = models.IntegerField(null=True, blank=True, help_text="Total followers across platforms")
    response_time = models.CharField(max_length=50, blank=True, help_text="Typical response time to comments")
    social_handles = models.JSONField(
        default=dict, blank=True, help_text="Social handles: youtube, tiktok, pinterest, threads, telegram"
    )

    # ========== SEO & TECH ==========
    top_keywords_organic = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Top organic search keywords"
    )
    meta_title = models.CharField(max_length=255, blank=True, help_text="Website meta title")
    meta_description = models.TextField(blank=True, help_text="Website meta description")
    domain_authority = models.IntegerField(null=True, blank=True, help_text="Domain authority score (0-100)")
    technology_stack = models.JSONField(
        default=dict, blank=True, help_text="Tech stack: cms, analytics, marketing_tools"
    )
    blog_url = models.URLField(blank=True, help_text="Company blog URL")
    website_speed = models.CharField(max_length=50, blank=True, help_text="Website speed rating")

    # ========== REPUTATION ==========
    google_rating = models.FloatField(null=True, blank=True, help_text="Google Maps rating (0-5)")
    trustpilot_score = models.FloatField(null=True, blank=True, help_text="Trustpilot score (0-5)")
    google_reviews_count = models.IntegerField(null=True, blank=True, help_text="Number of Google reviews")
    featured_testimonial = models.TextField(blank=True, help_text="Featured customer testimonial")
    awards = ArrayField(models.CharField(max_length=255), default=list, blank=True, help_text="Awards and recognitions")
    certifications = ArrayField(
        models.CharField(max_length=255), default=list, blank=True, help_text="Certifications (ISO, etc.)"
    )
    press_mentions = ArrayField(models.URLField(), default=list, blank=True, help_text="Press mention URLs")

    # ========== PRODUCT INFO ==========
    flagship_product = models.CharField(max_length=255, blank=True, help_text="Main product/service name")
    price_level = models.CharField(max_length=10, blank=True, help_text="Price level: $, $$, $$$, $$$$")
    product_categories = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Product/service categories"
    )
    new_arrival_frequency = models.CharField(max_length=50, blank=True, help_text="How often new products launch")
    sales_cycle_length = models.CharField(max_length=50, blank=True, help_text="Typical sales cycle length")
    delivery_time = models.CharField(max_length=50, blank=True, help_text="Typical delivery time")
    free_shipping_limit = models.IntegerField(null=True, blank=True, help_text="Free shipping threshold amount")
    support_channels = ArrayField(
        models.CharField(max_length=50), default=list, blank=True, help_text="Support channels: chat, email, phone"
    )

    # ========== LOCAL BUSINESS ==========
    is_local_business = models.BooleanField(default=False, help_text="Is this a local business")
    opening_hours = models.JSONField(default=dict, blank=True, help_text="Opening hours by day")
    price_range_text = models.CharField(max_length=100, blank=True, help_text="Price range description")
    has_parking = models.BooleanField(default=False, help_text="Has parking available")
    wheelchair_access = models.BooleanField(default=False, help_text="Wheelchair accessible")
    pet_friendly = models.BooleanField(default=False, help_text="Pet friendly")
    reservation_link = models.URLField(blank=True, help_text="Reservation booking URL")
    menu_link = models.URLField(blank=True, help_text="Menu URL (for restaurants)")

    # ========== COMPETITORS (Original) ==========
    competitors = ArrayField(models.CharField(max_length=255), default=list, blank=True, help_text="Main competitors")

    # ========== AI CONFIGURATION ==========
    ai_instructions = models.TextField(blank=True, help_text="Custom instructions for AI content generation")
    ai_safety_level = models.CharField(
        max_length=20, blank=True, default="moderate", help_text="AI safety: strict, moderate, relaxed"
    )
    ai_creativity_temp = models.FloatField(
        null=True, blank=True, default=0.7, help_text="AI creativity temperature (0.0-1.0)"
    )
    ai_post_length_pref = models.CharField(
        max_length=20, blank=True, default="medium", help_text="Preferred post length: short, medium, long"
    )
    ai_emoji_density = models.CharField(
        max_length=20, blank=True, default="moderate", help_text="Emoji usage: none, minimal, moderate, heavy"
    )
    ai_language_variant = models.CharField(
        max_length=10, blank=True, default="cs_CZ", help_text="Language variant: cs_CZ, en_US, etc."
    )
    ai_negative_prompts = ArrayField(
        models.CharField(max_length=255), default=list, blank=True, help_text="Things AI should never do/say"
    )

    # ========== SCRAPED DATA SOURCE ==========
    scraped_from_url = models.URLField(blank=True)
    scraped_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "company_dna"
        verbose_name = "Company DNA"
        verbose_name_plural = "Company DNAs"

    def __str__(self):
        return f"DNA for {self.company.name}"

    def get_tone_description(self) -> dict:
        """Get human-readable tone descriptions."""

        def scale_to_text(value, low_label, high_label):
            if value < 30:
                return f"Very {low_label}"
            elif value < 45:
                return low_label
            elif value < 55:
                return "Balanced"
            elif value < 70:
                return high_label
            else:
                return f"Very {high_label}"

        return {
            "formality": scale_to_text(self.tone_formal_casual, "Formal", "Casual"),
            "mood": scale_to_text(self.tone_serious_playful, "Serious", "Playful"),
            "respect": scale_to_text(self.tone_respectful_irreverent, "Respectful", "Irreverent"),
            "enthusiasm": scale_to_text(self.tone_matter_of_fact_enthusiastic, "Matter of Fact", "Enthusiastic"),
        }
