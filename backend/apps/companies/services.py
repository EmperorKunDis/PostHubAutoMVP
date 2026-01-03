"""
Company services for PostHub.

Business logic for company management.
"""

import hashlib
import logging

from django.db import transaction
from django.utils.text import slugify

from apps.ai_gateway.providers.perplexity import PerplexityProvider
from apps.core.exceptions import SubscriptionLimitException

from .models import Company, CompanyDNA, CompanyStatus, OnboardingStep

logger = logging.getLogger(__name__)


def search_companies_perplexity(query: str, limit: int = 5, email_hint: str = "") -> list[dict]:
    """
    Search for companies using Perplexity AI web search.

    Args:
        query: Search query (company name)
        limit: Maximum number of results
        email_hint: User's email to extract domain hint (optional)

    Returns:
        List of company search results
    """
    import json
    import re

    # Extract domain hint from email
    domain_hint = ""
    if email_hint and "@" in email_hint:
        domain = email_hint.split("@")[1].lower()
        personal_domains = [
            "gmail.com",
            "yahoo.com",
            "outlook.com",
            "hotmail.com",
            "icloud.com",
            "seznam.cz",
            "proton.me",
            "protonmail.com",
        ]
        if domain not in personal_domains:
            domain_hint = f" (possibly from domain: {domain})"

    try:
        provider = PerplexityProvider()

        prompt = f"""Find up to {limit} real companies matching the search query: "{query}"{domain_hint}

For each company found, provide:
- name: Official company name
- website: Company website URL (if available)
- address: Company headquarters address or location
- description: Brief one-sentence description of what the company does

Return ONLY a valid JSON array. Example format:
[
  {{"name": "Company Name", "website": "https://example.com", "address": "City, Country", "description": "Brief description"}}
]

If no companies found, return empty array: []
Do NOT include any explanations, markdown, or code blocks - only the raw JSON array."""

        result = provider.generate_text(
            prompt=prompt,
            temperature=0.1,
            max_tokens=2000,
            timeout=30,
        )

        # Parse the JSON response - handle various Perplexity response formats
        text = result.strip()

        # Remove markdown code blocks if present
        text = re.sub(r"```json\s*", "", text)
        text = re.sub(r"```\s*", "", text)

        # Find JSON array in response
        start = text.find("[")
        end = text.rfind("]") + 1
        if start >= 0 and end > start:
            json_str = text[start:end]

            # Clean up common JSON issues
            # Remove trailing commas before ] or }
            json_str = re.sub(r",\s*]", "]", json_str)
            json_str = re.sub(r",\s*}", "}", json_str)

            # Try to parse
            try:
                companies = json.loads(json_str)
            except json.JSONDecodeError as parse_err:
                logger.warning(f"JSON parse error: {parse_err}, trying line by line")
                # Try to extract individual objects
                companies = []
                obj_pattern = r"\{[^{}]*\}"
                for match in re.finditer(obj_pattern, json_str):
                    try:
                        obj = json.loads(match.group())
                        if "name" in obj:
                            companies.append(obj)
                    except json.JSONDecodeError:
                        continue

            results = []
            for company in companies[:limit]:
                if not isinstance(company, dict):
                    continue
                # Generate a unique placeId from company name
                name = company.get("name", "")
                if not name:
                    continue
                place_id = hashlib.md5(name.encode()).hexdigest()
                results.append(
                    {
                        "placeId": place_id,
                        "name": name,
                        "address": company.get("address", ""),
                        "website": company.get("website", ""),
                        "description": company.get("description", ""),
                    }
                )
            return results

        return []

    except Exception as e:
        logger.error(f"Perplexity company search failed: {e}")
        return []


def get_company_details_perplexity(
    company_name: str,
    website: str = "",
    email_domain: str = "",
    geolocation_scope: str = "",
) -> dict:
    """
    Get comprehensive company DNA using Perplexity AI (~90 fields).

    Args:
        company_name: Name of the company
        website: Optional website URL
        email_domain: Optional email domain for targeting
        geolocation_scope: Optional country/region scope

    Returns:
        Company details dict with extensive DNA fields
    """
    try:
        provider = PerplexityProvider()

        website_hint = f" (website: {website})" if website else ""
        domain_hint = f" (domain: {email_domain})" if email_domain else ""
        geo_hint = f" Focus on companies in {geolocation_scope}." if geolocation_scope else ""

        prompt = f"""Research the company "{company_name}"{website_hint}{domain_hint}.{geo_hint}

Provide COMPREHENSIVE company intelligence. Return ONLY a valid JSON object with ALL fields below.
For MISSING data, use: "" for strings, null for numbers, [] for arrays.
ACCURACY > Completeness. Better empty than wrong.

{{
  "name": "Official company name",
  "website": "Company website URL",
  "address": "Full headquarters address",
  "city": "City",
  "country": "Country",
  "phone": "Phone number",
  "industry": "Industry/sector",
  "description": "2-3 sentence description",

  "dna": {{
    "mission": "Mission statement (1-2 sentences)",
    "vision": "Vision statement",
    "values": ["Core value 1", "Core value 2"],
    "usp": "Unique Selling Proposition",
    "tagline": "Brand tagline/slogan",
    "logo_url": "Primary logo URL",
    "primary_color": "#HEXCODE",
    "secondary_color": "#HEXCODE",

    "founded_year": 2020,
    "employee_count": "Range like 50-100 or 500+",
    "revenue_range": "Range like $1M-$5M or $50M+",
    "operating_markets": ["Country1", "Country2"],
    "business_type": "B2B / B2C / B2G / D2C",
    "business_model": "SaaS / E-commerce / Agency / Marketplace / etc",
    "legal_name": "Full legal name if different from brand",
    "stock_symbol": "NASDAQ/NYSE ticker if public",

    "target_audience": "Description of ideal customer",
    "audience_pain_points": ["Pain point 1", "Pain point 2"],
    "audience_desires": ["Desire/goal 1", "Desire/goal 2"],
    "audience_age_range": "Range like 25-45",
    "audience_gender_split": "e.g. 60% female or Mixed",
    "audience_education": "High school / Bachelor / Graduate",
    "audience_income": "Income bracket",
    "audience_interests": ["Interest 1", "Interest 2"],
    "audience_generation": "Gen Z / Millennial / Gen X",
    "buying_motivation": "Primary reason customers buy",

    "best_platform": "LinkedIn / Instagram / TikTok / YouTube / etc",
    "posting_frequency": "Daily / 3x week / Weekly",
    "preferred_format": "Video / Carousel / Image / Text",
    "avg_engagement_rate": 3.5,
    "top_hashtags": ["#hashtag1", "#hashtag2"],
    "branded_hashtag": "#MainBrandHashtag",
    "community_size_total": 50000,
    "response_time": "Average response time to comments",
    "facebook_url": "Facebook page URL",
    "instagram_url": "Instagram profile URL",
    "linkedin_url": "LinkedIn company URL",
    "twitter_url": "Twitter/X profile URL",
    "youtube_url": "YouTube channel URL",
    "tiktok_url": "TikTok profile URL",

    "top_keywords_organic": ["keyword1", "keyword2"],
    "meta_title": "Website meta title",
    "meta_description": "Website meta description",
    "domain_authority": 45,
    "blog_url": "Blog URL if exists",
    "website_speed": "Fast / Medium / Slow",

    "google_rating": 4.5,
    "trustpilot_score": 4.2,
    "google_reviews_count": 250,
    "featured_testimonial": "A great customer testimonial quote",
    "awards": ["Award 1", "Award 2"],
    "certifications": ["ISO 9001", "SOC 2"],

    "flagship_product": "Main product/service name",
    "price_level": "$ / $$ / $$$ / $$$$",
    "product_categories": ["Category1", "Category2"],
    "sales_cycle_length": "1 week / 3 months / etc",
    "delivery_time": "Typical delivery/onboarding time",
    "support_channels": ["Live chat", "Email", "Phone"],

    "competitors": ["Competitor1", "Competitor2", "Competitor3"]
  }}
}}

Return ONLY the JSON. No markdown, no code blocks, no explanations."""

        result = provider.generate_text(
            prompt=prompt,
            temperature=0.1,
            max_tokens=4000,
            timeout=60,
        )

        # Parse JSON response
        import json
        import re

        text = result.strip()

        # Remove markdown code blocks if present
        text = re.sub(r"```json\s*", "", text)
        text = re.sub(r"```\s*", "", text)

        start = text.find("{")
        end = text.rfind("}") + 1
        if start >= 0 and end > start:
            json_str = text[start:end]
            data = json.loads(json_str)

            place_id = hashlib.md5(company_name.encode()).hexdigest()
            return {
                "placeId": place_id,
                "name": data.get("name", company_name),
                "website": data.get("website", website),
                "address": data.get("address", ""),
                "city": data.get("city", ""),
                "country": data.get("country", ""),
                "phone": data.get("phone", ""),
                "industry": data.get("industry", ""),
                "description": data.get("description", ""),
                "dna": data.get("dna", {}),
            }

        return {}

    except Exception as e:
        logger.error(f"Perplexity company details failed: {e}")
        return {}


def company_create(
    *,
    organization,  # Organization instance
    name: str,
    website: str = "",
    industry: str = "",
    description: str = "",
) -> Company:
    """
    Create a new company under an organization.

    Args:
        organization: The organization this company belongs to
        name: Company name
        website: Company website URL
        industry: Industry category
        description: Company description

    Returns:
        Created Company instance

    Raises:
        SubscriptionLimitException: If organization has reached company limit
    """
    # Check limit
    if not organization.can_add_company():
        raise SubscriptionLimitException(
            message=f"Company limit reached ({organization.total_company_limit}). "
            f"Upgrade your plan or purchase add-on."
        )

    # Generate unique slug within organization
    base_slug = slugify(name)
    slug = base_slug
    counter = 1
    while Company.objects.filter(organization=organization, slug=slug).exists():
        slug = f"{base_slug}-{counter}"
        counter += 1

    with transaction.atomic():
        company = Company.objects.create(
            organization=organization,
            name=name,
            slug=slug,
            website=website,
            industry=industry,
            description=description,
            status=CompanyStatus.DRAFT,
            onboarding_step=OnboardingStep.COMPANY_SEARCH,
        )

        # Create empty DNA
        CompanyDNA.objects.create(company=company)

        return company


def company_update(
    *,
    company: Company,
    name: str | None = None,
    website: str | None = None,
    industry: str | None = None,
    description: str | None = None,
    default_language: str | None = None,
    facebook_url: str | None = None,
    instagram_url: str | None = None,
    linkedin_url: str | None = None,
    twitter_url: str | None = None,
) -> Company:
    """
    Update company details.

    Args:
        company: Company to update
        name: New name
        website: New website
        industry: New industry
        description: New description
        default_language: Default language
        facebook_url: Facebook page URL
        instagram_url: Instagram profile URL
        linkedin_url: LinkedIn page URL
        twitter_url: Twitter profile URL

    Returns:
        Updated company
    """
    update_fields = []

    if name is not None:
        company.name = name
        update_fields.append("name")

    if website is not None:
        company.website = website
        update_fields.append("website")

    if industry is not None:
        company.industry = industry
        update_fields.append("industry")

    if description is not None:
        company.description = description
        update_fields.append("description")

    if default_language is not None:
        company.default_language = default_language
        update_fields.append("default_language")

    if facebook_url is not None:
        company.facebook_url = facebook_url
        update_fields.append("facebook_url")

    if instagram_url is not None:
        company.instagram_url = instagram_url
        update_fields.append("instagram_url")

    if linkedin_url is not None:
        company.linkedin_url = linkedin_url
        update_fields.append("linkedin_url")

    if twitter_url is not None:
        company.twitter_url = twitter_url
        update_fields.append("twitter_url")

    if update_fields:
        company.save(update_fields=update_fields)

    return company


def company_update_status(
    *,
    company: Company,
    status: str,
) -> Company:
    """
    Update company status.

    Args:
        company: Company to update
        status: New status

    Returns:
        Updated company
    """
    company.status = status
    company.save(update_fields=["status"])
    return company


def company_advance_onboarding(
    *,
    company: Company,
    step: str,
) -> Company:
    """
    Advance company to next onboarding step.

    Args:
        company: Company to update
        step: Next step

    Returns:
        Updated company
    """
    company.onboarding_step = step

    if step == OnboardingStep.COMPLETED:
        company.onboarding_completed = True
        company.status = CompanyStatus.ACTIVE

    company.save(update_fields=["onboarding_step", "onboarding_completed", "status"])
    return company


def company_dna_update(*, company: Company, **kwargs) -> CompanyDNA:
    """
    Update company DNA with atomic transaction and row-level locking.

    Uses select_for_update to prevent race conditions when multiple
    concurrent requests try to update the same DNA.

    Args:
        company: Company whose DNA to update
        **kwargs: DNA fields to update

    Returns:
        Updated CompanyDNA
    """
    with transaction.atomic():
        # Try to get existing DNA with lock, or create new one
        try:
            dna = CompanyDNA.objects.select_for_update().get(company=company)
        except CompanyDNA.DoesNotExist:
            # Create new DNA - this is safe as company is unique
            dna = CompanyDNA.objects.create(company=company)
            # Re-fetch with lock for subsequent updates
            dna = CompanyDNA.objects.select_for_update().get(pk=dna.pk)

        update_fields = []
        for field, value in kwargs.items():
            if hasattr(dna, field) and value is not None:
                setattr(dna, field, value)
                update_fields.append(field)

        if update_fields:
            dna.save(update_fields=update_fields)

        return dna


def company_delete(*, company: Company) -> None:
    """
    Delete a company and all related content.

    Args:
        company: Company to delete
    """
    # Cascade delete will handle related objects
    company.delete()


def set_google_place_data(
    *,
    company: Company,
    place_id: str,
    name: str = "",
    address: str = "",
    city: str = "",
    country: str = "",
    website: str = "",
    phone: str = "",
) -> Company:
    """
    Update company with Google Places data.

    Args:
        company: Company to update
        place_id: Google Place ID
        name: Business name
        address: Full address
        city: City
        country: Country
        website: Website URL
        phone: Phone number

    Returns:
        Updated company
    """
    company.google_place_id = place_id
    if name:
        company.name = name
    if address:
        company.address = address
    if city:
        company.city = city
    if country:
        company.country = country
    if website:
        company.website = website
    if phone:
        company.phone = phone

    company.save()
    return company
