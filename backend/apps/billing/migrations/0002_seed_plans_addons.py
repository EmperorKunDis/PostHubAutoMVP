# Data migration to seed initial subscription plans and add-ons

from django.db import migrations
from decimal import Decimal


def create_plans(apps, schema_editor):
    """Create initial subscription plans."""
    SubscriptionPlan = apps.get_model('billing', 'SubscriptionPlan')

    plans = [
        {
            'code': 'basic',
            'name': 'PostHub Basic',
            'description': 'Perfect for solopreneurs and small businesses getting started with content marketing.',
            'price_monthly': Decimal('990.00'),
            'price_yearly': Decimal('9900.00'),
            'currency': 'CZK',
            'max_companies': 1,
            'max_personas_per_company': 3,
            'max_posts_per_month': 20,
            'max_platforms': 3,
            'includes_images': False,
            'includes_video': False,
            'priority_queue': False,
            'trial_days': 14,
            'sort_order': 1,
            'is_active': True,
        },
        {
            'code': 'pro',
            'name': 'PostHub Pro',
            'description': 'Ideal for growing businesses with multiple brands or product lines.',
            'price_monthly': Decimal('2490.00'),
            'price_yearly': Decimal('24900.00'),
            'currency': 'CZK',
            'max_companies': 2,
            'max_personas_per_company': 6,
            'max_posts_per_month': 50,
            'max_platforms': 6,
            'includes_images': True,
            'includes_video': False,
            'priority_queue': False,
            'trial_days': 14,
            'sort_order': 2,
            'is_active': True,
        },
        {
            'code': 'ultimate',
            'name': 'PostHub Ultimate',
            'description': 'For agencies and enterprises managing multiple client brands.',
            'price_monthly': Decimal('7490.00'),
            'price_yearly': Decimal('74900.00'),
            'currency': 'CZK',
            'max_companies': 3,
            'max_personas_per_company': 12,
            'max_posts_per_month': None,  # Unlimited
            'max_platforms': None,  # All
            'includes_images': True,
            'includes_video': True,
            'priority_queue': True,
            'trial_days': 14,
            'sort_order': 3,
            'is_active': True,
        },
    ]

    for plan_data in plans:
        SubscriptionPlan.objects.create(**plan_data)


def create_addons(apps, schema_editor):
    """Create initial add-ons."""
    AddOn = apps.get_model('billing', 'AddOn')

    addons = [
        {
            'code': 'extra_company',
            'name': 'Extra Company',
            'description': 'Add an additional company slot to your account.',
            'price_monthly': Decimal('1490.00'),
            'currency': 'CZK',
            'provides_extra_companies': 1,
            'provides_extra_personas': 0,
            'provides_priority_queue': False,
            'max_quantity': 10,
            'is_active': True,
        },
        {
            'code': 'extra_personas',
            'name': 'Extra Personas',
            'description': 'Add 3 additional personas per company.',
            'price_monthly': Decimal('490.00'),
            'currency': 'CZK',
            'provides_extra_companies': 0,
            'provides_extra_personas': 3,
            'provides_priority_queue': False,
            'max_quantity': 5,
            'is_active': True,
        },
        {
            'code': 'priority_queue',
            'name': 'Priority Queue',
            'description': 'Get faster AI content generation with priority processing.',
            'price_monthly': Decimal('990.00'),
            'currency': 'CZK',
            'provides_extra_companies': 0,
            'provides_extra_personas': 0,
            'provides_priority_queue': True,
            'max_quantity': 1,
            'is_active': True,
        },
    ]

    for addon_data in addons:
        AddOn.objects.create(**addon_data)


def reverse_plans(apps, schema_editor):
    """Remove seeded plans."""
    SubscriptionPlan = apps.get_model('billing', 'SubscriptionPlan')
    SubscriptionPlan.objects.filter(code__in=['basic', 'pro', 'ultimate']).delete()


def reverse_addons(apps, schema_editor):
    """Remove seeded add-ons."""
    AddOn = apps.get_model('billing', 'AddOn')
    AddOn.objects.filter(code__in=['extra_company', 'extra_personas', 'priority_queue']).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('billing', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(create_plans, reverse_plans),
        migrations.RunPython(create_addons, reverse_addons),
    ]
