"""
Company serializers for PostHub API.

Note: All serializers use camelCase for JSON output.
"""

from rest_framework import serializers

from .models import Company, CompanyDNA, OnboardingStep


class CompanyDNASerializer(serializers.ModelSerializer):
    """Serializer for company DNA."""

    companyId = serializers.UUIDField(source="company_id", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    # ========== BRAND IDENTITY ==========
    logoUrlPrimary = serializers.URLField(source="logo_url_primary", required=False, allow_blank=True)
    logoUrlIcon = serializers.URLField(source="logo_url_icon", required=False, allow_blank=True)
    logoUrlInverted = serializers.URLField(source="logo_url_inverted", required=False, allow_blank=True)
    backgroundColor = serializers.CharField(source="background_color", required=False, allow_blank=True)
    fontPrimary = serializers.CharField(source="font_primary", required=False, allow_blank=True)
    fontSecondary = serializers.CharField(source="font_secondary", required=False, allow_blank=True)
    emojiStyle = serializers.ListField(source="emoji_style", child=serializers.CharField(), required=False)
    forbiddenWords = serializers.ListField(source="forbidden_words", child=serializers.CharField(), required=False)
    mediaKitUrl = serializers.URLField(source="media_kit_url", required=False, allow_blank=True)

    # ========== BUSINESS FACTS ==========
    foundedYear = serializers.IntegerField(source="founded_year", required=False, allow_null=True)
    employeeCount = serializers.CharField(source="employee_count", required=False, allow_blank=True)
    revenueRange = serializers.CharField(source="revenue_range", required=False, allow_blank=True)
    operatingMarkets = serializers.ListField(source="operating_markets", child=serializers.CharField(), required=False)
    businessType = serializers.CharField(source="business_type", required=False, allow_blank=True)
    businessModel = serializers.CharField(source="business_model", required=False, allow_blank=True)
    keyPartners = serializers.ListField(source="key_partners", child=serializers.CharField(), required=False)
    legalName = serializers.CharField(source="legal_name", required=False, allow_blank=True)
    taxId = serializers.CharField(source="tax_id", required=False, allow_blank=True)
    stockSymbol = serializers.CharField(source="stock_symbol", required=False, allow_blank=True)

    # ========== TARGET AUDIENCE (Original) ==========
    targetAudience = serializers.CharField(source="target_audience", required=False, allow_blank=True)
    audiencePainPoints = serializers.ListField(
        source="audience_pain_points", child=serializers.CharField(), required=False
    )
    audienceDesires = serializers.ListField(source="audience_desires", child=serializers.CharField(), required=False)

    # ========== AUDIENCE DETAIL ==========
    audienceAgeRange = serializers.CharField(source="audience_age_range", required=False, allow_blank=True)
    audienceGenderSplit = serializers.CharField(source="audience_gender_split", required=False, allow_blank=True)
    audienceEducation = serializers.CharField(source="audience_education", required=False, allow_blank=True)
    audienceIncome = serializers.CharField(source="audience_income", required=False, allow_blank=True)
    audienceInterests = serializers.ListField(
        source="audience_interests", child=serializers.CharField(), required=False
    )
    audienceGeneration = serializers.CharField(source="audience_generation", required=False, allow_blank=True)
    buyingMotivation = serializers.CharField(source="buying_motivation", required=False, allow_blank=True)

    # ========== TONE OF VOICE ==========
    toneFormalCasual = serializers.IntegerField(source="tone_formal_casual", required=False)
    toneSeriousPlayful = serializers.IntegerField(source="tone_serious_playful", required=False)
    toneRespectfulIrreverent = serializers.IntegerField(source="tone_respectful_irreverent", required=False)
    toneMatterOfFactEnthusiastic = serializers.IntegerField(source="tone_matter_of_fact_enthusiastic", required=False)
    toneDescription = serializers.DictField(source="get_tone_description", read_only=True)

    # ========== LANGUAGE PREFERENCES ==========
    preferredWords = serializers.ListField(source="preferred_words", child=serializers.CharField(), required=False)
    avoidedWords = serializers.ListField(source="avoided_words", child=serializers.CharField(), required=False)

    # ========== CONTENT TOPICS ==========
    contentThemes = serializers.ListField(source="content_themes", child=serializers.CharField(), required=False)
    industryTopics = serializers.ListField(source="industry_topics", child=serializers.CharField(), required=False)

    # ========== VISUAL IDENTITY ==========
    primaryColor = serializers.CharField(source="primary_color", required=False, allow_blank=True)
    secondaryColor = serializers.CharField(source="secondary_color", required=False, allow_blank=True)
    accentColor = serializers.CharField(source="accent_color", required=False, allow_blank=True)
    logoUrl = serializers.URLField(source="logo_url", required=False, allow_blank=True)
    brandFonts = serializers.ListField(source="brand_fonts", child=serializers.CharField(), required=False)

    # ========== SOCIAL MEDIA INTELLIGENCE ==========
    bestPlatform = serializers.CharField(source="best_platform", required=False, allow_blank=True)
    postingFrequency = serializers.CharField(source="posting_frequency", required=False, allow_blank=True)
    preferredFormat = serializers.CharField(source="preferred_format", required=False, allow_blank=True)
    avgEngagementRate = serializers.FloatField(source="avg_engagement_rate", required=False, allow_null=True)
    topHashtags = serializers.ListField(source="top_hashtags", child=serializers.CharField(), required=False)
    influencerMentions = serializers.ListField(
        source="influencer_mentions", child=serializers.CharField(), required=False
    )
    brandedHashtag = serializers.CharField(source="branded_hashtag", required=False, allow_blank=True)
    communitySizeTotal = serializers.IntegerField(source="community_size_total", required=False, allow_null=True)
    responseTime = serializers.CharField(source="response_time", required=False, allow_blank=True)
    socialHandles = serializers.JSONField(source="social_handles", required=False)

    # ========== SEO & TECH ==========
    topKeywordsOrganic = serializers.ListField(
        source="top_keywords_organic", child=serializers.CharField(), required=False
    )
    metaTitle = serializers.CharField(source="meta_title", required=False, allow_blank=True)
    metaDescription = serializers.CharField(source="meta_description", required=False, allow_blank=True)
    domainAuthority = serializers.IntegerField(source="domain_authority", required=False, allow_null=True)
    technologyStack = serializers.JSONField(source="technology_stack", required=False)
    blogUrl = serializers.URLField(source="blog_url", required=False, allow_blank=True)
    websiteSpeed = serializers.CharField(source="website_speed", required=False, allow_blank=True)

    # ========== REPUTATION ==========
    googleRating = serializers.FloatField(source="google_rating", required=False, allow_null=True)
    trustpilotScore = serializers.FloatField(source="trustpilot_score", required=False, allow_null=True)
    googleReviewsCount = serializers.IntegerField(source="google_reviews_count", required=False, allow_null=True)
    featuredTestimonial = serializers.CharField(source="featured_testimonial", required=False, allow_blank=True)
    awards = serializers.ListField(child=serializers.CharField(), required=False)
    certifications = serializers.ListField(child=serializers.CharField(), required=False)
    pressMentions = serializers.ListField(source="press_mentions", child=serializers.URLField(), required=False)

    # ========== PRODUCT INFO ==========
    flagshipProduct = serializers.CharField(source="flagship_product", required=False, allow_blank=True)
    priceLevel = serializers.CharField(source="price_level", required=False, allow_blank=True)
    productCategories = serializers.ListField(
        source="product_categories", child=serializers.CharField(), required=False
    )
    newArrivalFrequency = serializers.CharField(source="new_arrival_frequency", required=False, allow_blank=True)
    salesCycleLength = serializers.CharField(source="sales_cycle_length", required=False, allow_blank=True)
    deliveryTime = serializers.CharField(source="delivery_time", required=False, allow_blank=True)
    freeShippingLimit = serializers.IntegerField(source="free_shipping_limit", required=False, allow_null=True)
    supportChannels = serializers.ListField(source="support_channels", child=serializers.CharField(), required=False)

    # ========== LOCAL BUSINESS ==========
    isLocalBusiness = serializers.BooleanField(source="is_local_business", required=False)
    openingHours = serializers.JSONField(source="opening_hours", required=False)
    priceRangeText = serializers.CharField(source="price_range_text", required=False, allow_blank=True)
    hasParking = serializers.BooleanField(source="has_parking", required=False)
    wheelchairAccess = serializers.BooleanField(source="wheelchair_access", required=False)
    petFriendly = serializers.BooleanField(source="pet_friendly", required=False)
    reservationLink = serializers.URLField(source="reservation_link", required=False, allow_blank=True)
    menuLink = serializers.URLField(source="menu_link", required=False, allow_blank=True)

    # ========== AI CONFIGURATION ==========
    aiInstructions = serializers.CharField(source="ai_instructions", required=False, allow_blank=True)
    aiSafetyLevel = serializers.CharField(source="ai_safety_level", required=False, allow_blank=True)
    aiCreativityTemp = serializers.FloatField(source="ai_creativity_temp", required=False, allow_null=True)
    aiPostLengthPref = serializers.CharField(source="ai_post_length_pref", required=False, allow_blank=True)
    aiEmojiDensity = serializers.CharField(source="ai_emoji_density", required=False, allow_blank=True)
    aiLanguageVariant = serializers.CharField(source="ai_language_variant", required=False, allow_blank=True)
    aiNegativePrompts = serializers.ListField(
        source="ai_negative_prompts", child=serializers.CharField(), required=False
    )

    # ========== SCRAPED DATA SOURCE ==========
    scrapedFromUrl = serializers.URLField(source="scraped_from_url", read_only=True)
    scrapedAt = serializers.DateTimeField(source="scraped_at", read_only=True)

    class Meta:
        model = CompanyDNA
        fields = [
            "id",
            "companyId",
            # Brand Identity
            "mission",
            "vision",
            "values",
            "usp",
            "tagline",
            "logoUrlPrimary",
            "logoUrlIcon",
            "logoUrlInverted",
            "backgroundColor",
            "fontPrimary",
            "fontSecondary",
            "emojiStyle",
            "forbiddenWords",
            "mediaKitUrl",
            # Business Facts
            "foundedYear",
            "employeeCount",
            "revenueRange",
            "operatingMarkets",
            "businessType",
            "businessModel",
            "keyPartners",
            "legalName",
            "taxId",
            "stockSymbol",
            # Target Audience
            "targetAudience",
            "audiencePainPoints",
            "audienceDesires",
            "audienceAgeRange",
            "audienceGenderSplit",
            "audienceEducation",
            "audienceIncome",
            "audienceInterests",
            "audienceGeneration",
            "buyingMotivation",
            # Tone of Voice
            "toneFormalCasual",
            "toneSeriousPlayful",
            "toneRespectfulIrreverent",
            "toneMatterOfFactEnthusiastic",
            "toneDescription",
            # Language Preferences
            "preferredWords",
            "avoidedWords",
            # Content Topics
            "contentThemes",
            "industryTopics",
            "hashtags",
            # Visual Identity
            "primaryColor",
            "secondaryColor",
            "accentColor",
            "logoUrl",
            "brandFonts",
            # Social Media Intelligence
            "bestPlatform",
            "postingFrequency",
            "preferredFormat",
            "avgEngagementRate",
            "topHashtags",
            "influencerMentions",
            "brandedHashtag",
            "communitySizeTotal",
            "responseTime",
            "socialHandles",
            # SEO & Tech
            "topKeywordsOrganic",
            "metaTitle",
            "metaDescription",
            "domainAuthority",
            "technologyStack",
            "blogUrl",
            "websiteSpeed",
            # Reputation
            "googleRating",
            "trustpilotScore",
            "googleReviewsCount",
            "featuredTestimonial",
            "awards",
            "certifications",
            "pressMentions",
            # Product Info
            "flagshipProduct",
            "priceLevel",
            "productCategories",
            "newArrivalFrequency",
            "salesCycleLength",
            "deliveryTime",
            "freeShippingLimit",
            "supportChannels",
            # Local Business
            "isLocalBusiness",
            "openingHours",
            "priceRangeText",
            "hasParking",
            "wheelchairAccess",
            "petFriendly",
            "reservationLink",
            "menuLink",
            # Competitors
            "competitors",
            # AI Configuration
            "aiInstructions",
            "aiSafetyLevel",
            "aiCreativityTemp",
            "aiPostLengthPref",
            "aiEmojiDensity",
            "aiLanguageVariant",
            "aiNegativePrompts",
            # Scraped Data
            "scrapedFromUrl",
            "scrapedAt",
            "createdAt",
            "updatedAt",
        ]


class CompanySerializer(serializers.ModelSerializer):
    """Full serializer for company data."""

    organizationId = serializers.UUIDField(source="organization_id", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)
    personasCount = serializers.SerializerMethodField()
    canAddPersona = serializers.BooleanField(source="can_add_persona", read_only=True)

    def get_personasCount(self, obj):
        """Get persona count from annotation or fallback to property."""
        if hasattr(obj, "persona_count"):
            return obj.persona_count
        return obj.personas_count

    onboardingCompleted = serializers.BooleanField(source="onboarding_completed", read_only=True)
    onboardingStep = serializers.CharField(source="onboarding_step")
    defaultLanguage = serializers.CharField(source="default_language")
    googlePlaceId = serializers.CharField(source="google_place_id", read_only=True)
    facebookUrl = serializers.URLField(source="facebook_url")
    instagramUrl = serializers.URLField(source="instagram_url")
    linkedinUrl = serializers.URLField(source="linkedin_url")
    twitterUrl = serializers.URLField(source="twitter_url")

    dna = CompanyDNASerializer(read_only=True)

    class Meta:
        model = Company
        fields = [
            "id",
            "organizationId",
            "name",
            "slug",
            "status",
            "website",
            "industry",
            "description",
            "address",
            "city",
            "country",
            "email",
            "phone",
            "defaultLanguage",
            "timezone",
            "facebookUrl",
            "instagramUrl",
            "linkedinUrl",
            "twitterUrl",
            "onboardingCompleted",
            "onboardingStep",
            "googlePlaceId",
            "personasCount",
            "canAddPersona",
            "dna",
            "createdAt",
            "updatedAt",
        ]
        read_only_fields = ["id", "slug", "organizationId", "createdAt", "updatedAt"]


class CompanyListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for company lists."""

    organizationId = serializers.UUIDField(source="organization_id", read_only=True)
    personasCount = serializers.SerializerMethodField()
    onboardingCompleted = serializers.BooleanField(source="onboarding_completed", read_only=True)

    def get_personasCount(self, obj):
        """
        Get persona count from annotation or fallback to property.

        Uses annotated persona_count to avoid N+1 queries when listing companies.
        Falls back to the model property for single object queries.
        """
        # Prefer annotated value (persona_count - no 's')
        if hasattr(obj, "persona_count"):
            return obj.persona_count
        # Fallback to property (personas_count - with 's')
        return obj.personas_count

    class Meta:
        model = Company
        fields = [
            "id",
            "organizationId",
            "name",
            "slug",
            "status",
            "industry",
            "personasCount",
            "onboardingCompleted",
        ]


class CompanyCreateSerializer(serializers.Serializer):
    """Serializer for creating a company."""

    name = serializers.CharField(max_length=255)
    website = serializers.URLField(required=False, allow_blank=True)
    industry = serializers.CharField(required=False, allow_blank=True, max_length=100)
    description = serializers.CharField(required=False, allow_blank=True)


class CompanyUpdateSerializer(serializers.Serializer):
    """Serializer for updating a company."""

    name = serializers.CharField(required=False, max_length=255)
    website = serializers.URLField(required=False, allow_blank=True)
    industry = serializers.CharField(required=False, allow_blank=True, max_length=100)
    description = serializers.CharField(required=False, allow_blank=True)
    defaultLanguage = serializers.CharField(source="default_language", required=False, max_length=10)
    facebookUrl = serializers.URLField(source="facebook_url", required=False, allow_blank=True)
    instagramUrl = serializers.URLField(source="instagram_url", required=False, allow_blank=True)
    linkedinUrl = serializers.URLField(source="linkedin_url", required=False, allow_blank=True)
    twitterUrl = serializers.URLField(source="twitter_url", required=False, allow_blank=True)


class CompanyDNAUpdateSerializer(serializers.Serializer):
    """Serializer for updating company DNA."""

    # ========== BRAND IDENTITY ==========
    mission = serializers.CharField(required=False, allow_blank=True)
    vision = serializers.CharField(required=False, allow_blank=True)
    values = serializers.ListField(child=serializers.CharField(), required=False)
    usp = serializers.CharField(required=False, allow_blank=True)
    tagline = serializers.CharField(required=False, allow_blank=True, max_length=255)
    logoUrlPrimary = serializers.URLField(source="logo_url_primary", required=False, allow_blank=True)
    logoUrlIcon = serializers.URLField(source="logo_url_icon", required=False, allow_blank=True)
    logoUrlInverted = serializers.URLField(source="logo_url_inverted", required=False, allow_blank=True)
    backgroundColor = serializers.CharField(source="background_color", required=False, allow_blank=True, max_length=7)
    fontPrimary = serializers.CharField(source="font_primary", required=False, allow_blank=True)
    fontSecondary = serializers.CharField(source="font_secondary", required=False, allow_blank=True)
    emojiStyle = serializers.ListField(source="emoji_style", child=serializers.CharField(), required=False)
    forbiddenWords = serializers.ListField(source="forbidden_words", child=serializers.CharField(), required=False)
    mediaKitUrl = serializers.URLField(source="media_kit_url", required=False, allow_blank=True)

    # ========== BUSINESS FACTS ==========
    foundedYear = serializers.IntegerField(source="founded_year", required=False, allow_null=True)
    employeeCount = serializers.CharField(source="employee_count", required=False, allow_blank=True)
    revenueRange = serializers.CharField(source="revenue_range", required=False, allow_blank=True)
    operatingMarkets = serializers.ListField(source="operating_markets", child=serializers.CharField(), required=False)
    businessType = serializers.CharField(source="business_type", required=False, allow_blank=True)
    businessModel = serializers.CharField(source="business_model", required=False, allow_blank=True)
    keyPartners = serializers.ListField(source="key_partners", child=serializers.CharField(), required=False)
    legalName = serializers.CharField(source="legal_name", required=False, allow_blank=True)
    taxId = serializers.CharField(source="tax_id", required=False, allow_blank=True)
    stockSymbol = serializers.CharField(source="stock_symbol", required=False, allow_blank=True)

    # ========== TARGET AUDIENCE ==========
    targetAudience = serializers.CharField(source="target_audience", required=False, allow_blank=True)
    audiencePainPoints = serializers.ListField(
        source="audience_pain_points", child=serializers.CharField(), required=False
    )
    audienceDesires = serializers.ListField(source="audience_desires", child=serializers.CharField(), required=False)
    audienceAgeRange = serializers.CharField(source="audience_age_range", required=False, allow_blank=True)
    audienceGenderSplit = serializers.CharField(source="audience_gender_split", required=False, allow_blank=True)
    audienceEducation = serializers.CharField(source="audience_education", required=False, allow_blank=True)
    audienceIncome = serializers.CharField(source="audience_income", required=False, allow_blank=True)
    audienceInterests = serializers.ListField(
        source="audience_interests", child=serializers.CharField(), required=False
    )
    audienceGeneration = serializers.CharField(source="audience_generation", required=False, allow_blank=True)
    buyingMotivation = serializers.CharField(source="buying_motivation", required=False, allow_blank=True)

    # ========== TONE OF VOICE ==========
    toneFormalCasual = serializers.IntegerField(source="tone_formal_casual", required=False, min_value=0, max_value=100)
    toneSeriousPlayful = serializers.IntegerField(
        source="tone_serious_playful", required=False, min_value=0, max_value=100
    )
    toneRespectfulIrreverent = serializers.IntegerField(
        source="tone_respectful_irreverent", required=False, min_value=0, max_value=100
    )
    toneMatterOfFactEnthusiastic = serializers.IntegerField(
        source="tone_matter_of_fact_enthusiastic", required=False, min_value=0, max_value=100
    )

    # ========== LANGUAGE PREFERENCES ==========
    preferredWords = serializers.ListField(source="preferred_words", child=serializers.CharField(), required=False)
    avoidedWords = serializers.ListField(source="avoided_words", child=serializers.CharField(), required=False)

    # ========== CONTENT TOPICS ==========
    contentThemes = serializers.ListField(source="content_themes", child=serializers.CharField(), required=False)
    industryTopics = serializers.ListField(source="industry_topics", child=serializers.CharField(), required=False)
    hashtags = serializers.ListField(child=serializers.CharField(), required=False)

    # ========== VISUAL IDENTITY ==========
    primaryColor = serializers.CharField(source="primary_color", required=False, allow_blank=True, max_length=7)
    secondaryColor = serializers.CharField(source="secondary_color", required=False, allow_blank=True, max_length=7)
    accentColor = serializers.CharField(source="accent_color", required=False, allow_blank=True, max_length=7)
    logoUrl = serializers.URLField(source="logo_url", required=False, allow_blank=True)
    brandFonts = serializers.ListField(source="brand_fonts", child=serializers.CharField(), required=False)

    # ========== SOCIAL MEDIA INTELLIGENCE ==========
    bestPlatform = serializers.CharField(source="best_platform", required=False, allow_blank=True)
    postingFrequency = serializers.CharField(source="posting_frequency", required=False, allow_blank=True)
    preferredFormat = serializers.CharField(source="preferred_format", required=False, allow_blank=True)
    avgEngagementRate = serializers.FloatField(source="avg_engagement_rate", required=False, allow_null=True)
    topHashtags = serializers.ListField(source="top_hashtags", child=serializers.CharField(), required=False)
    influencerMentions = serializers.ListField(
        source="influencer_mentions", child=serializers.CharField(), required=False
    )
    brandedHashtag = serializers.CharField(source="branded_hashtag", required=False, allow_blank=True)
    communitySizeTotal = serializers.IntegerField(source="community_size_total", required=False, allow_null=True)
    responseTime = serializers.CharField(source="response_time", required=False, allow_blank=True)
    socialHandles = serializers.JSONField(source="social_handles", required=False)

    # ========== SEO & TECH ==========
    topKeywordsOrganic = serializers.ListField(
        source="top_keywords_organic", child=serializers.CharField(), required=False
    )
    metaTitle = serializers.CharField(source="meta_title", required=False, allow_blank=True)
    metaDescription = serializers.CharField(source="meta_description", required=False, allow_blank=True)
    domainAuthority = serializers.IntegerField(source="domain_authority", required=False, allow_null=True)
    technologyStack = serializers.JSONField(source="technology_stack", required=False)
    blogUrl = serializers.URLField(source="blog_url", required=False, allow_blank=True)
    websiteSpeed = serializers.CharField(source="website_speed", required=False, allow_blank=True)

    # ========== REPUTATION ==========
    googleRating = serializers.FloatField(source="google_rating", required=False, allow_null=True)
    trustpilotScore = serializers.FloatField(source="trustpilot_score", required=False, allow_null=True)
    googleReviewsCount = serializers.IntegerField(source="google_reviews_count", required=False, allow_null=True)
    featuredTestimonial = serializers.CharField(source="featured_testimonial", required=False, allow_blank=True)
    awards = serializers.ListField(child=serializers.CharField(), required=False)
    certifications = serializers.ListField(child=serializers.CharField(), required=False)
    pressMentions = serializers.ListField(source="press_mentions", child=serializers.URLField(), required=False)

    # ========== PRODUCT INFO ==========
    flagshipProduct = serializers.CharField(source="flagship_product", required=False, allow_blank=True)
    priceLevel = serializers.CharField(source="price_level", required=False, allow_blank=True)
    productCategories = serializers.ListField(
        source="product_categories", child=serializers.CharField(), required=False
    )
    newArrivalFrequency = serializers.CharField(source="new_arrival_frequency", required=False, allow_blank=True)
    salesCycleLength = serializers.CharField(source="sales_cycle_length", required=False, allow_blank=True)
    deliveryTime = serializers.CharField(source="delivery_time", required=False, allow_blank=True)
    freeShippingLimit = serializers.IntegerField(source="free_shipping_limit", required=False, allow_null=True)
    supportChannels = serializers.ListField(source="support_channels", child=serializers.CharField(), required=False)

    # ========== LOCAL BUSINESS ==========
    isLocalBusiness = serializers.BooleanField(source="is_local_business", required=False)
    openingHours = serializers.JSONField(source="opening_hours", required=False)
    priceRangeText = serializers.CharField(source="price_range_text", required=False, allow_blank=True)
    hasParking = serializers.BooleanField(source="has_parking", required=False)
    wheelchairAccess = serializers.BooleanField(source="wheelchair_access", required=False)
    petFriendly = serializers.BooleanField(source="pet_friendly", required=False)
    reservationLink = serializers.URLField(source="reservation_link", required=False, allow_blank=True)
    menuLink = serializers.URLField(source="menu_link", required=False, allow_blank=True)

    # ========== COMPETITORS ==========
    competitors = serializers.ListField(child=serializers.CharField(), required=False)

    # ========== AI CONFIGURATION ==========
    aiInstructions = serializers.CharField(source="ai_instructions", required=False, allow_blank=True)
    aiSafetyLevel = serializers.CharField(source="ai_safety_level", required=False, allow_blank=True)
    aiCreativityTemp = serializers.FloatField(source="ai_creativity_temp", required=False, allow_null=True)
    aiPostLengthPref = serializers.CharField(source="ai_post_length_pref", required=False, allow_blank=True)
    aiEmojiDensity = serializers.CharField(source="ai_emoji_density", required=False, allow_blank=True)
    aiLanguageVariant = serializers.CharField(source="ai_language_variant", required=False, allow_blank=True)
    aiNegativePrompts = serializers.ListField(
        source="ai_negative_prompts", child=serializers.CharField(), required=False
    )


class OnboardingStepSerializer(serializers.Serializer):
    """Serializer for advancing onboarding step."""

    step = serializers.ChoiceField(choices=OnboardingStep.choices)
