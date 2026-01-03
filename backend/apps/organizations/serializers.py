"""
Organization serializers for PostHub API.

Note: All serializers use camelCase for JSON output.
"""

from rest_framework import serializers

from .models import Organization


class OrganizationSerializer(serializers.ModelSerializer):
    """
    Serializer for organization data.
    """

    ownerId = serializers.UUIDField(source="owner_id", read_only=True)
    ownerEmail = serializers.EmailField(source="owner.email", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)
    companiesCount = serializers.IntegerField(source="companies_count", read_only=True)
    totalCompanyLimit = serializers.IntegerField(source="total_company_limit", read_only=True)
    canAddCompany = serializers.BooleanField(source="can_add_company", read_only=True)
    subscriptionStatus = serializers.CharField(source="subscription_status")
    subscriptionPlan = serializers.CharField(source="subscription_plan")
    maxCompanies = serializers.IntegerField(source="max_companies", read_only=True)
    extraCompaniesAddon = serializers.IntegerField(source="extra_companies_addon", read_only=True)
    trialStartedAt = serializers.DateTimeField(source="trial_started_at", read_only=True)
    trialEndsAt = serializers.DateTimeField(source="trial_ends_at", read_only=True)
    isTrialActive = serializers.BooleanField(source="is_trial_active", read_only=True)
    isSubscriptionActive = serializers.BooleanField(source="is_subscription_active", read_only=True)
    postsThisMonth = serializers.IntegerField(source="posts_this_month", read_only=True)
    maxPostsPerMonth = serializers.IntegerField(source="max_posts_per_month", read_only=True)
    hasImageGeneration = serializers.BooleanField(source="has_image_generation", read_only=True)
    hasVideoGeneration = serializers.BooleanField(source="has_video_generation", read_only=True)

    class Meta:
        model = Organization
        fields = [
            "id",
            "name",
            "slug",
            "ownerId",
            "ownerEmail",
            "subscriptionStatus",
            "subscriptionPlan",
            "maxCompanies",
            "extraCompaniesAddon",
            "companiesCount",
            "totalCompanyLimit",
            "canAddCompany",
            "trialStartedAt",
            "trialEndsAt",
            "isTrialActive",
            "isSubscriptionActive",
            "postsThisMonth",
            "maxPostsPerMonth",
            "hasImageGeneration",
            "hasVideoGeneration",
            "createdAt",
            "updatedAt",
        ]
        read_only_fields = [
            "id",
            "slug",
            "ownerId",
            "ownerEmail",
            "subscriptionStatus",
            "subscriptionPlan",
            "maxCompanies",
            "extraCompaniesAddon",
            "createdAt",
            "updatedAt",
        ]


class OrganizationUpdateSerializer(serializers.Serializer):
    """
    Serializer for updating organization.
    """

    name = serializers.CharField(required=False, max_length=255)


class OrganizationListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for organization lists.
    """

    ownerEmail = serializers.EmailField(source="owner.email", read_only=True)
    companiesCount = serializers.IntegerField(source="companies_count", read_only=True)
    subscriptionStatus = serializers.CharField(source="subscription_status")
    subscriptionPlan = serializers.CharField(source="subscription_plan")

    class Meta:
        model = Organization
        fields = [
            "id",
            "name",
            "slug",
            "ownerEmail",
            "subscriptionStatus",
            "subscriptionPlan",
            "companiesCount",
        ]


class PlanLimitsSerializer(serializers.Serializer):
    """
    Serializer for plan limits information.
    """

    plan = serializers.CharField()
    maxCompanies = serializers.IntegerField(source="max_companies")
    maxPersonasPerCompany = serializers.IntegerField(source="max_personas_per_company")
    maxPostsPerMonth = serializers.IntegerField(source="max_posts_per_month", allow_null=True)
    platforms = serializers.IntegerField(allow_null=True)
    images = serializers.BooleanField()
    video = serializers.BooleanField()
    priceCzk = serializers.IntegerField(source="price_czk")


class SubscriptionInfoSerializer(serializers.Serializer):
    """
    Serializer for subscription information.
    """

    currentPlan = serializers.CharField(source="subscription_plan")
    status = serializers.CharField(source="subscription_status")
    trialEndsAt = serializers.DateTimeField(source="trial_ends_at", allow_null=True)
    isActive = serializers.BooleanField(source="is_subscription_active")
    usage = serializers.SerializerMethodField()
    limits = serializers.SerializerMethodField()

    def get_usage(self, obj):
        return {
            "companies": obj.companies_count,
            "maxCompanies": obj.total_company_limit,
            "postsThisMonth": obj.posts_this_month,
            "maxPostsPerMonth": obj.max_posts_per_month,
        }

    def get_limits(self, obj):
        limits = obj.get_plan_limits()
        return {
            "maxPersonasPerCompany": limits.get("max_personas_per_company"),
            "images": limits.get("images", False),
            "video": limits.get("video", False),
        }
