"""
Billing serializers for PostHub.

Serializers for billing API responses with camelCase output.
"""

from rest_framework import serializers

from .models import AddOn, Invoice, OrganizationAddOn, SubscriptionPlan


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    """Serializer for subscription plans."""

    priceMonthly = serializers.DecimalField(
        source="price_monthly",
        max_digits=10,
        decimal_places=2,
    )
    priceYearly = serializers.DecimalField(
        source="price_yearly",
        max_digits=10,
        decimal_places=2,
    )
    maxCompanies = serializers.IntegerField(source="max_companies")
    maxPersonasPerCompany = serializers.IntegerField(source="max_personas_per_company")
    maxPostsPerMonth = serializers.IntegerField(source="max_posts_per_month", allow_null=True)
    maxPlatforms = serializers.IntegerField(source="max_platforms", allow_null=True)
    includesImages = serializers.BooleanField(source="includes_images")
    includesVideo = serializers.BooleanField(source="includes_video")
    priorityQueue = serializers.BooleanField(source="priority_queue")
    trialDays = serializers.IntegerField(source="trial_days")
    yearlySavingsPercent = serializers.IntegerField(source="yearly_savings_percent", read_only=True)

    class Meta:
        model = SubscriptionPlan
        fields = [
            "id",
            "code",
            "name",
            "description",
            "priceMonthly",
            "priceYearly",
            "currency",
            "maxCompanies",
            "maxPersonasPerCompany",
            "maxPostsPerMonth",
            "maxPlatforms",
            "includesImages",
            "includesVideo",
            "priorityQueue",
            "trialDays",
            "yearlySavingsPercent",
        ]


class SubscriptionPlanListSerializer(serializers.ModelSerializer):
    """Simplified serializer for plan listing."""

    priceMonthly = serializers.DecimalField(
        source="price_monthly",
        max_digits=10,
        decimal_places=2,
    )
    priceYearly = serializers.DecimalField(
        source="price_yearly",
        max_digits=10,
        decimal_places=2,
    )
    maxCompanies = serializers.IntegerField(source="max_companies")
    yearlySavingsPercent = serializers.IntegerField(source="yearly_savings_percent", read_only=True)

    class Meta:
        model = SubscriptionPlan
        fields = [
            "id",
            "code",
            "name",
            "priceMonthly",
            "priceYearly",
            "currency",
            "maxCompanies",
            "yearlySavingsPercent",
        ]


class AddOnSerializer(serializers.ModelSerializer):
    """Serializer for add-ons."""

    priceMonthly = serializers.DecimalField(
        source="price_monthly",
        max_digits=10,
        decimal_places=2,
    )
    providesExtraCompanies = serializers.IntegerField(source="provides_extra_companies")
    providesExtraPersonas = serializers.IntegerField(source="provides_extra_personas")
    providesPriorityQueue = serializers.BooleanField(source="provides_priority_queue")
    maxQuantity = serializers.IntegerField(source="max_quantity", allow_null=True)

    class Meta:
        model = AddOn
        fields = [
            "id",
            "code",
            "name",
            "description",
            "priceMonthly",
            "currency",
            "providesExtraCompanies",
            "providesExtraPersonas",
            "providesPriorityQueue",
            "maxQuantity",
        ]


class OrganizationAddOnSerializer(serializers.ModelSerializer):
    """Serializer for organization add-ons."""

    addon = AddOnSerializer(read_only=True)
    totalMonthlyPrice = serializers.DecimalField(
        source="total_monthly_price",
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )
    isActive = serializers.BooleanField(source="is_active")

    class Meta:
        model = OrganizationAddOn
        fields = [
            "id",
            "addon",
            "quantity",
            "totalMonthlyPrice",
            "isActive",
        ]


class InvoiceSerializer(serializers.ModelSerializer):
    """Serializer for invoices."""

    stripeInvoiceId = serializers.CharField(source="stripe_invoice_id")
    amountPaid = serializers.DecimalField(
        source="amount_paid",
        max_digits=10,
        decimal_places=2,
    )
    invoiceUrl = serializers.URLField(source="invoice_url")
    invoicePdf = serializers.URLField(source="invoice_pdf")
    invoiceDate = serializers.DateTimeField(source="invoice_date")
    dueDate = serializers.DateTimeField(source="due_date")
    paidAt = serializers.DateTimeField(source="paid_at")
    periodStart = serializers.DateTimeField(source="period_start")
    periodEnd = serializers.DateTimeField(source="period_end")
    isPaid = serializers.BooleanField(source="is_paid", read_only=True)

    class Meta:
        model = Invoice
        fields = [
            "id",
            "stripeInvoiceId",
            "number",
            "amount",
            "amountPaid",
            "currency",
            "status",
            "description",
            "invoiceUrl",
            "invoicePdf",
            "invoiceDate",
            "dueDate",
            "paidAt",
            "periodStart",
            "periodEnd",
            "isPaid",
        ]


class SubscriptionInfoSerializer(serializers.Serializer):
    """Serializer for current subscription info."""

    plan = serializers.CharField()
    status = serializers.CharField()
    maxCompanies = serializers.IntegerField()
    companiesUsed = serializers.IntegerField()
    trialEndsAt = serializers.DateTimeField(allow_null=True)
    canAddCompany = serializers.BooleanField()
    postsThisMonth = serializers.IntegerField()
    maxPostsPerMonth = serializers.IntegerField(allow_null=True)
    hasImageGeneration = serializers.BooleanField()
    hasVideoGeneration = serializers.BooleanField()


class CreateCheckoutSerializer(serializers.Serializer):
    """Serializer for checkout creation request."""

    plan = serializers.CharField(max_length=20)
    billingCycle = serializers.ChoiceField(choices=["monthly", "yearly"], default="monthly")


class AddCompanyAddonSerializer(serializers.Serializer):
    """Serializer for adding company add-on."""

    quantity = serializers.IntegerField(min_value=1, max_value=10, default=1)


class PortalRequestSerializer(serializers.Serializer):
    """Serializer for portal session request."""

    returnUrl = serializers.URLField(required=False)
