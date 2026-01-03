"""
Company Intelligence Prompt for Perplexity AI.

Comprehensive prompt that scrapes all company data from the web
and fills the CompanyDNA model with relevant information.
"""


def get_company_intelligence_prompt(
    company_name: str,
    website: str = "",
    industry: str = "",
    existing_data: dict = None,
) -> str:
    """
    Generate comprehensive prompt for company intelligence scraping.

    Args:
        company_name: Name of the company
        website: Company website URL
        industry: Known industry
        existing_data: Any existing data to consider

    Returns:
        Prompt string for Perplexity AI
    """
    website_hint = f" (website: {website})" if website else ""
    industry_hint = f" in the {industry} industry" if industry else ""

    return f"""Research the company "{company_name}"{website_hint}{industry_hint} comprehensively and return ALL available information in the exact JSON format below.

IMPORTANT: Search the web thoroughly including:
- Company website and about pages
- Social media profiles (LinkedIn, Facebook, Instagram, Twitter, YouTube, TikTok)
- Review sites (Google, Trustpilot, Yelp)
- News articles and press releases
- Business directories
- SEO tools data

Return ONLY a valid JSON object with these exact fields. Use empty string "" or null for unavailable data:

{{
  "brand_identity": {{
    "mission": "Company mission statement",
    "vision": "Company vision statement",
    "values": ["value1", "value2", "value3"],
    "usp": "Unique selling proposition",
    "tagline": "Company tagline/slogan",
    "logo_url_primary": "URL to main logo",
    "logo_url_icon": "URL to favicon/icon",
    "primary_color": "#hexcolor",
    "secondary_color": "#hexcolor",
    "accent_color": "#hexcolor",
    "background_color": "#hexcolor",
    "font_primary": "Primary font name",
    "font_secondary": "Secondary font name",
    "emoji_style": ["preferred", "emoji", "types"],
    "forbidden_words": ["words", "never", "to", "use"]
  }},

  "business_facts": {{
    "legal_name": "Legal company name",
    "founded_year": 2020,
    "employee_count": "50-100",
    "revenue_range": "$1M-$5M",
    "operating_markets": ["Czech Republic", "Slovakia"],
    "business_type": "B2B/B2C/D2C",
    "business_model": "SaaS/E-commerce/Agency",
    "key_partners": ["partner1", "partner2"],
    "tax_id": "CZ12345678",
    "stock_symbol": "TICK"
  }},

  "social_media": {{
    "facebook_url": "https://facebook.com/company",
    "instagram_url": "https://instagram.com/company",
    "linkedin_url": "https://linkedin.com/company/company",
    "twitter_url": "https://twitter.com/company",
    "youtube_url": "https://youtube.com/@company",
    "tiktok_url": "https://tiktok.com/@company",
    "best_platform": "Instagram",
    "posting_frequency": "daily/weekly/monthly",
    "preferred_format": "video/carousel/stories",
    "avg_engagement_rate": 3.5,
    "top_hashtags": ["#hashtag1", "#hashtag2"],
    "branded_hashtag": "#CompanyName",
    "community_size_total": 50000,
    "response_time": "within 1 hour",
    "influencer_mentions": ["influencer1", "influencer2"]
  }},

  "seo_tech": {{
    "meta_title": "Company - Tagline",
    "meta_description": "Company meta description",
    "top_keywords_organic": ["keyword1", "keyword2"],
    "domain_authority": 45,
    "blog_url": "https://company.com/blog",
    "website_speed": "fast/medium/slow",
    "technology_stack": {{
      "cms": "WordPress",
      "analytics": ["Google Analytics", "Hotjar"],
      "marketing_tools": ["Mailchimp", "HubSpot"]
    }}
  }},

  "reputation": {{
    "google_rating": 4.5,
    "google_reviews_count": 120,
    "trustpilot_score": 4.2,
    "featured_testimonial": "Best company ever - Customer Name",
    "awards": ["Award 1 2023", "Award 2 2022"],
    "certifications": ["ISO 9001", "GDPR Compliant"],
    "press_mentions": ["https://news.com/article1"]
  }},

  "audience": {{
    "target_audience": "Description of ideal customer",
    "audience_age_range": "25-45",
    "audience_gender_split": "60% female, 40% male",
    "audience_education": "University educated",
    "audience_income": "Middle to upper middle class",
    "audience_interests": ["technology", "business", "innovation"],
    "audience_generation": "Millennials",
    "buying_motivation": "Quality and convenience",
    "audience_pain_points": ["problem1", "problem2"],
    "audience_desires": ["desire1", "desire2"]
  }},

  "products": {{
    "flagship_product": "Main Product Name",
    "price_level": "$$",
    "product_categories": ["category1", "category2"],
    "new_arrival_frequency": "monthly",
    "sales_cycle_length": "1-2 weeks",
    "delivery_time": "2-3 days",
    "free_shipping_limit": 1500,
    "support_channels": ["chat", "email", "phone"]
  }},

  "local_business": {{
    "is_local_business": false,
    "address": "Full address",
    "city": "Prague",
    "country": "Czech Republic",
    "phone": "+420 123 456 789",
    "opening_hours": {{
      "monday": "9:00-18:00",
      "tuesday": "9:00-18:00",
      "wednesday": "9:00-18:00",
      "thursday": "9:00-18:00",
      "friday": "9:00-17:00",
      "saturday": "closed",
      "sunday": "closed"
    }},
    "has_parking": true,
    "wheelchair_access": true,
    "pet_friendly": false,
    "reservation_link": "https://company.com/reserve",
    "menu_link": "https://company.com/menu"
  }},

  "content_dna": {{
    "content_themes": ["theme1", "theme2"],
    "industry_topics": ["topic1", "topic2"],
    "tone_formal_casual": 50,
    "tone_serious_playful": 50,
    "tone_respectful_irreverent": 50,
    "tone_matter_of_fact_enthusiastic": 70,
    "preferred_words": ["word1", "word2"],
    "avoided_words": ["avoid1", "avoid2"],
    "competitors": ["competitor1", "competitor2"]
  }},

  "ai_config": {{
    "ai_safety_level": "moderate",
    "ai_creativity_temp": 0.7,
    "ai_post_length_pref": "medium",
    "ai_emoji_density": "moderate",
    "ai_language_variant": "cs_CZ",
    "ai_negative_prompts": ["never mention", "avoid saying"]
  }}
}}

RULES:
1. Only include data you can verify from web sources
2. Use empty string "" for text fields with no data
3. Use empty array [] for list fields with no data
4. Use null for numeric fields with no data
5. For tone values, estimate based on their content style (0-100 scale)
6. Return ONLY the JSON, no explanations or markdown
"""


def parse_company_intelligence_response(response_text: str) -> dict:
    """
    Parse the company intelligence response from Perplexity.

    Args:
        response_text: Raw response from Perplexity

    Returns:
        Parsed dictionary with company data
    """
    import json
    import re

    # Clean up response
    text = response_text.strip()

    # Remove markdown code blocks
    text = re.sub(r"```json\s*", "", text)
    text = re.sub(r"```\s*", "", text)

    # Find JSON object
    start = text.find("{")
    end = text.rfind("}") + 1

    if start >= 0 and end > start:
        json_str = text[start:end]

        # Clean up common JSON issues
        json_str = re.sub(r",\s*}", "}", json_str)
        json_str = re.sub(r",\s*]", "]", json_str)

        try:
            return json.loads(json_str)
        except json.JSONDecodeError:
            return {}

    return {}


def flatten_company_intelligence(data: dict) -> dict:
    """
    Flatten nested company intelligence data for CompanyDNA model.

    Args:
        data: Nested dictionary from parse_company_intelligence_response

    Returns:
        Flat dictionary ready for CompanyDNA.objects.update()
    """
    result = {}

    # Brand Identity
    if "brand_identity" in data:
        bi = data["brand_identity"]
        result.update(
            {
                "mission": bi.get("mission", ""),
                "vision": bi.get("vision", ""),
                "values": bi.get("values", []),
                "usp": bi.get("usp", ""),
                "tagline": bi.get("tagline", ""),
                "logo_url_primary": bi.get("logo_url_primary", ""),
                "logo_url_icon": bi.get("logo_url_icon", ""),
                "primary_color": bi.get("primary_color", ""),
                "secondary_color": bi.get("secondary_color", ""),
                "accent_color": bi.get("accent_color", ""),
                "background_color": bi.get("background_color", ""),
                "font_primary": bi.get("font_primary", ""),
                "font_secondary": bi.get("font_secondary", ""),
                "emoji_style": bi.get("emoji_style", []),
                "forbidden_words": bi.get("forbidden_words", []),
            }
        )

    # Business Facts
    if "business_facts" in data:
        bf = data["business_facts"]
        result.update(
            {
                "legal_name": bf.get("legal_name", ""),
                "founded_year": bf.get("founded_year"),
                "employee_count": bf.get("employee_count", ""),
                "revenue_range": bf.get("revenue_range", ""),
                "operating_markets": bf.get("operating_markets", []),
                "business_type": bf.get("business_type", ""),
                "business_model": bf.get("business_model", ""),
                "key_partners": bf.get("key_partners", []),
                "tax_id": bf.get("tax_id", ""),
                "stock_symbol": bf.get("stock_symbol", ""),
            }
        )

    # Social Media
    if "social_media" in data:
        sm = data["social_media"]
        result.update(
            {
                "best_platform": sm.get("best_platform", ""),
                "posting_frequency": sm.get("posting_frequency", ""),
                "preferred_format": sm.get("preferred_format", ""),
                "avg_engagement_rate": sm.get("avg_engagement_rate"),
                "top_hashtags": sm.get("top_hashtags", []),
                "branded_hashtag": sm.get("branded_hashtag", ""),
                "community_size_total": sm.get("community_size_total"),
                "response_time": sm.get("response_time", ""),
                "influencer_mentions": sm.get("influencer_mentions", []),
                "social_handles": {
                    "youtube": sm.get("youtube_url", ""),
                    "tiktok": sm.get("tiktok_url", ""),
                },
            }
        )

    # SEO & Tech
    if "seo_tech" in data:
        st = data["seo_tech"]
        result.update(
            {
                "meta_title": st.get("meta_title", ""),
                "meta_description": st.get("meta_description", ""),
                "top_keywords_organic": st.get("top_keywords_organic", []),
                "domain_authority": st.get("domain_authority"),
                "blog_url": st.get("blog_url", ""),
                "website_speed": st.get("website_speed", ""),
                "technology_stack": st.get("technology_stack", {}),
            }
        )

    # Reputation
    if "reputation" in data:
        rep = data["reputation"]
        result.update(
            {
                "google_rating": rep.get("google_rating"),
                "google_reviews_count": rep.get("google_reviews_count"),
                "trustpilot_score": rep.get("trustpilot_score"),
                "featured_testimonial": rep.get("featured_testimonial", ""),
                "awards": rep.get("awards", []),
                "certifications": rep.get("certifications", []),
                "press_mentions": rep.get("press_mentions", []),
            }
        )

    # Audience
    if "audience" in data:
        aud = data["audience"]
        result.update(
            {
                "target_audience": aud.get("target_audience", ""),
                "audience_age_range": aud.get("audience_age_range", ""),
                "audience_gender_split": aud.get("audience_gender_split", ""),
                "audience_education": aud.get("audience_education", ""),
                "audience_income": aud.get("audience_income", ""),
                "audience_interests": aud.get("audience_interests", []),
                "audience_generation": aud.get("audience_generation", ""),
                "buying_motivation": aud.get("buying_motivation", ""),
                "audience_pain_points": aud.get("audience_pain_points", []),
                "audience_desires": aud.get("audience_desires", []),
            }
        )

    # Products
    if "products" in data:
        prod = data["products"]
        result.update(
            {
                "flagship_product": prod.get("flagship_product", ""),
                "price_level": prod.get("price_level", ""),
                "product_categories": prod.get("product_categories", []),
                "new_arrival_frequency": prod.get("new_arrival_frequency", ""),
                "sales_cycle_length": prod.get("sales_cycle_length", ""),
                "delivery_time": prod.get("delivery_time", ""),
                "free_shipping_limit": prod.get("free_shipping_limit"),
                "support_channels": prod.get("support_channels", []),
            }
        )

    # Local Business
    if "local_business" in data:
        lb = data["local_business"]
        result.update(
            {
                "is_local_business": lb.get("is_local_business", False),
                "opening_hours": lb.get("opening_hours", {}),
                "has_parking": lb.get("has_parking", False),
                "wheelchair_access": lb.get("wheelchair_access", False),
                "pet_friendly": lb.get("pet_friendly", False),
                "reservation_link": lb.get("reservation_link", ""),
                "menu_link": lb.get("menu_link", ""),
            }
        )

    # Content DNA
    if "content_dna" in data:
        cd = data["content_dna"]
        result.update(
            {
                "content_themes": cd.get("content_themes", []),
                "industry_topics": cd.get("industry_topics", []),
                "tone_formal_casual": cd.get("tone_formal_casual", 50),
                "tone_serious_playful": cd.get("tone_serious_playful", 50),
                "tone_respectful_irreverent": cd.get("tone_respectful_irreverent", 50),
                "tone_matter_of_fact_enthusiastic": cd.get("tone_matter_of_fact_enthusiastic", 50),
                "preferred_words": cd.get("preferred_words", []),
                "avoided_words": cd.get("avoided_words", []),
                "competitors": cd.get("competitors", []),
            }
        )

    # AI Config
    if "ai_config" in data:
        ai = data["ai_config"]
        result.update(
            {
                "ai_safety_level": ai.get("ai_safety_level", "moderate"),
                "ai_creativity_temp": ai.get("ai_creativity_temp", 0.7),
                "ai_post_length_pref": ai.get("ai_post_length_pref", "medium"),
                "ai_emoji_density": ai.get("ai_emoji_density", "moderate"),
                "ai_language_variant": ai.get("ai_language_variant", "cs_CZ"),
                "ai_negative_prompts": ai.get("ai_negative_prompts", []),
            }
        )

    return result
