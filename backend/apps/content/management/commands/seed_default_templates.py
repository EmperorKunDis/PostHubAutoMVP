"""
Management command to seed default content templates.

Creates system-wide default templates for common content types:
- Product Announcement
- Company News
- Industry Insight
- Promotional Content

Usage:
    python manage.py seed_default_templates           # Seed templates
    python manage.py seed_default_templates --dry-run # Preview only
    python manage.py seed_default_templates --force   # Replace existing
"""

from django.core.management.base import BaseCommand

from apps.content.models import ContentTemplate, TemplateType


# Default template definitions
DEFAULT_TEMPLATES = [
    # Product Announcement Templates
    {
        "name": "Product Launch Announcement",
        "description": "Ideal for announcing new product releases, major updates, or feature launches. "
        "Structured to build excitement while clearly communicating key benefits.",
        "template_type": TemplateType.PRODUCT_ANNOUNCEMENT,
        "structure": {
            "sections": [
                "Attention-Grabbing Headline",
                "Introduction & Context",
                "Key Features & Benefits",
                "How It Works",
                "Availability & Pricing",
                "Call to Action",
            ],
            "placeholders": {
                "product_name": "Name of the product or feature being announced",
                "launch_date": "When the product will be available",
                "key_benefit": "The primary value proposition",
                "target_audience": "Who will benefit most from this product",
                "unique_selling_point": "What sets this apart from alternatives",
            },
        },
        "tone_guidance": "Enthusiastic yet professional. Build excitement without hyperbole. "
        "Focus on tangible benefits for the reader. Use clear, jargon-free language "
        "that resonates with the target audience.",
    },
    {
        "name": "Feature Update Announcement",
        "description": "For announcing improvements to existing products or services. "
        "Emphasizes the value of updates to current users.",
        "template_type": TemplateType.PRODUCT_ANNOUNCEMENT,
        "structure": {
            "sections": [
                "What's New",
                "Why We Made This Change",
                "How It Benefits You",
                "How to Access the Update",
                "What's Coming Next",
            ],
            "placeholders": {
                "feature_name": "Name of the updated feature",
                "improvement_summary": "Brief description of what changed",
                "user_feedback": "Customer feedback that inspired the change",
                "migration_steps": "Any steps users need to take",
            },
        },
        "tone_guidance": "Appreciative and user-focused. Acknowledge customer feedback. "
        "Be transparent about changes. Maintain a helpful, supportive tone.",
    },
    # Company News Templates
    {
        "name": "Company Milestone Announcement",
        "description": "Share significant company achievements, anniversaries, or growth milestones. "
        "Builds credibility and strengthens brand perception.",
        "template_type": TemplateType.COMPANY_NEWS,
        "structure": {
            "sections": [
                "The Milestone",
                "Our Journey",
                "Key Achievements Along the Way",
                "Thank You to Our Community",
                "Looking Ahead",
            ],
            "placeholders": {
                "milestone": "The specific achievement being celebrated",
                "timeframe": "When this was achieved or time to achievement",
                "key_contributors": "People or teams to acknowledge",
                "future_vision": "What this milestone enables next",
            },
        },
        "tone_guidance": "Celebratory but humble. Express genuine gratitude. "
        "Share the credit with team, customers, and partners. "
        "Keep the focus on community and shared success.",
    },
    {
        "name": "Partnership Announcement",
        "description": "Announce new strategic partnerships, collaborations, or integrations. "
        "Highlights mutual value and expanded capabilities.",
        "template_type": TemplateType.COMPANY_NEWS,
        "structure": {
            "sections": [
                "Announcing the Partnership",
                "About Our Partner",
                "What This Means for You",
                "Integration Details",
                "Getting Started",
            ],
            "placeholders": {
                "partner_name": "Name of the partner organization",
                "partnership_type": "Nature of the collaboration",
                "combined_offering": "What the partnership delivers together",
                "availability": "When users can access partner benefits",
            },
        },
        "tone_guidance": "Professional and collaborative. Highlight mutual respect. "
        "Focus on customer benefits. Avoid technical jargon unless necessary.",
    },
    # Industry Insight Templates
    {
        "name": "Industry Trends Analysis",
        "description": "Share expert analysis of industry trends, market shifts, or emerging patterns. "
        "Positions your brand as a thought leader.",
        "template_type": TemplateType.INDUSTRY_INSIGHT,
        "structure": {
            "sections": [
                "Executive Summary",
                "Current State of the Industry",
                "Key Trends to Watch",
                "Data & Evidence",
                "Implications for Your Business",
                "Expert Recommendations",
            ],
            "placeholders": {
                "industry": "The industry or sector being analyzed",
                "timeframe": "Period covered by the analysis",
                "key_trend": "The most significant trend identified",
                "data_source": "Source of supporting data or research",
            },
        },
        "tone_guidance": "Authoritative yet accessible. Back claims with data. "
        "Be objective and balanced. Provide actionable insights. "
        "Write for busy professionals who need quick takeaways.",
    },
    {
        "name": "How-To Guide",
        "description": "Educational content that solves a specific problem or teaches a skill. "
        "Builds trust through helpful, actionable guidance.",
        "template_type": TemplateType.INDUSTRY_INSIGHT,
        "structure": {
            "sections": [
                "The Problem/Challenge",
                "Why This Matters",
                "Step-by-Step Solution",
                "Common Mistakes to Avoid",
                "Pro Tips",
                "Summary & Next Steps",
            ],
            "placeholders": {
                "topic": "The skill or problem being addressed",
                "target_reader": "Who this guide is for",
                "prerequisites": "What readers need before starting",
                "time_estimate": "How long this will take to complete",
            },
        },
        "tone_guidance": "Helpful and encouraging. Be specific and practical. "
        "Use numbered steps and clear formatting. Anticipate questions. "
        "Celebrate small wins throughout the guide.",
    },
    # Promotional Content Templates
    {
        "name": "Limited-Time Offer",
        "description": "Promote time-sensitive deals, sales, or special offers. "
        "Creates urgency while maintaining brand credibility.",
        "template_type": TemplateType.PROMOTIONAL,
        "structure": {
            "sections": [
                "The Offer",
                "What You Get",
                "Why Now",
                "How to Claim",
                "Terms & Conditions",
            ],
            "placeholders": {
                "offer_details": "Specific discount, deal, or promotion",
                "deadline": "When the offer expires",
                "savings": "Total value or savings amount",
                "promo_code": "Any required codes or links",
            },
        },
        "tone_guidance": "Urgent but not pushy. Be transparent about terms. "
        "Focus on value rather than scarcity. Maintain brand voice. "
        "Make the call-to-action crystal clear.",
    },
    {
        "name": "Customer Success Story",
        "description": "Showcase customer achievements using your product or service. "
        "Provides social proof while demonstrating real-world value.",
        "template_type": TemplateType.PROMOTIONAL,
        "structure": {
            "sections": [
                "Meet the Customer",
                "The Challenge They Faced",
                "The Solution",
                "The Results",
                "Key Takeaways",
                "Get Similar Results",
            ],
            "placeholders": {
                "customer_name": "Name or company (with permission)",
                "industry": "Customer's industry or sector",
                "challenge": "The problem they needed to solve",
                "metrics": "Quantifiable results achieved",
                "quote": "Direct testimonial from the customer",
            },
        },
        "tone_guidance": "Storytelling-focused. Let the customer be the hero. "
        "Use specific numbers and results. Be genuine and relatable. "
        "Subtly connect to your product's role in their success.",
    },
]


class Command(BaseCommand):
    """
    Management command to seed default content templates.
    """

    help = "Seed the database with default content templates"

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Preview what would be created without making changes",
        )
        parser.add_argument(
            "--force",
            action="store_true",
            help="Replace existing default templates with the same name",
        )

    def handle(self, *args, **options):
        dry_run = options["dry_run"]
        force = options["force"]

        if dry_run:
            self.stdout.write(self.style.WARNING("DRY RUN - No changes will be made\n"))

        created_count = 0
        updated_count = 0
        skipped_count = 0

        for template_data in DEFAULT_TEMPLATES:
            name = template_data["name"]
            template_type = template_data["template_type"]

            # Check if template already exists
            existing = ContentTemplate.objects.filter(
                name=name,
                is_default=True,
            ).first()

            if existing:
                if force:
                    if dry_run:
                        self.stdout.write(
                            self.style.WARNING(f"  Would update: {name} ({template_type})")
                        )
                    else:
                        # Update existing template
                        for key, value in template_data.items():
                            setattr(existing, key, value)
                        existing.save()
                        self.stdout.write(self.style.SUCCESS(f"  Updated: {name}"))
                    updated_count += 1
                else:
                    self.stdout.write(f"  Skipped (exists): {name}")
                    skipped_count += 1
            else:
                if dry_run:
                    self.stdout.write(
                        self.style.SUCCESS(f"  Would create: {name} ({template_type})")
                    )
                else:
                    ContentTemplate.objects.create(
                        is_default=True,
                        company=None,
                        **template_data,
                    )
                    self.stdout.write(self.style.SUCCESS(f"  Created: {name}"))
                created_count += 1

        # Summary
        self.stdout.write("")
        if dry_run:
            self.stdout.write(self.style.WARNING("DRY RUN SUMMARY:"))
            self.stdout.write(f"  Would create: {created_count}")
            self.stdout.write(f"  Would update: {updated_count}")
            self.stdout.write(f"  Would skip: {skipped_count}")
        else:
            self.stdout.write(self.style.SUCCESS("COMPLETED:"))
            self.stdout.write(f"  Created: {created_count}")
            self.stdout.write(f"  Updated: {updated_count}")
            self.stdout.write(f"  Skipped: {skipped_count}")

        # Total count
        total = ContentTemplate.objects.filter(is_default=True).count()
        if not dry_run:
            self.stdout.write(f"\nTotal default templates in database: {total}")
