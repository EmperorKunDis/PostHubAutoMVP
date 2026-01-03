"""
User serializers for PostHub API.

Note: All serializers use camelCase for JSON output.
"""

from rest_framework import serializers

from .models import User, UserRole


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer for user data.
    Used for returning user information in API responses.
    """

    firstName = serializers.CharField(source="first_name", required=False, allow_blank=True)
    lastName = serializers.CharField(source="last_name", required=False, allow_blank=True)
    fullName = serializers.CharField(source="full_name", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)
    organizationId = serializers.UUIDField(source="organization_id", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "firstName",
            "lastName",
            "fullName",
            "role",
            "organizationId",
            "createdAt",
            "updatedAt",
        ]
        read_only_fields = ["id", "email", "role", "createdAt", "updatedAt"]


class UserRegistrationSerializer(serializers.Serializer):
    """
    Serializer for supervisor registration.
    Creates User + Organization.
    """

    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    firstName = serializers.CharField(source="first_name", required=False, allow_blank=True)
    lastName = serializers.CharField(source="last_name", required=False, allow_blank=True)
    organizationName = serializers.CharField(
        source="organization_name",
        required=False,
        allow_blank=True,
        help_text="Optional organization name. Defaults to user email domain.",
    )

    def validate_email(self, value):
        """Validate that email is not already registered."""
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()


class UserUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating user profile.
    """

    firstName = serializers.CharField(source="first_name", required=False, allow_blank=True)
    lastName = serializers.CharField(source="last_name", required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ["firstName", "lastName"]


class UserListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for user lists.
    """

    firstName = serializers.CharField(source="first_name", read_only=True)
    lastName = serializers.CharField(source="last_name", read_only=True)
    fullName = serializers.CharField(source="full_name", read_only=True)

    class Meta:
        model = User
        fields = ["id", "email", "firstName", "lastName", "fullName", "role"]


class CreateMarketerSerializer(serializers.Serializer):
    """
    Serializer for creating a marketer.
    Used by Admin or Manager.
    """

    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    firstName = serializers.CharField(source="first_name", required=False, allow_blank=True)
    lastName = serializers.CharField(source="last_name", required=False, allow_blank=True)
    managerId = serializers.UUIDField(source="manager_id", required=False)

    def validate_email(self, value):
        """Validate that email is not already registered."""
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()

    def validate_managerId(self, value):
        """Validate that manager exists and has manager role."""
        if value:
            try:
                manager = User.objects.get(id=value)
                if manager.role != UserRole.MANAGER:
                    raise serializers.ValidationError("User is not a manager.")
            except User.DoesNotExist:
                raise serializers.ValidationError("Manager not found.")
        return value


class CreateManagerSerializer(serializers.Serializer):
    """
    Serializer for creating a manager.
    Used by Admin only.
    """

    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    firstName = serializers.CharField(source="first_name", required=False, allow_blank=True)
    lastName = serializers.CharField(source="last_name", required=False, allow_blank=True)

    def validate_email(self, value):
        """Validate that email is not already registered."""
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()


class AssignMarketerSerializer(serializers.Serializer):
    """
    Serializer for assigning a supervisor to a marketer.
    """

    marketerId = serializers.UUIDField(source="marketer_id")

    def validate_marketerId(self, value):
        """Validate that marketer exists and has marketer role."""
        try:
            marketer = User.objects.get(id=value)
            if marketer.role != UserRole.MARKETER:
                raise serializers.ValidationError("User is not a marketer.")
        except User.DoesNotExist:
            raise serializers.ValidationError("Marketer not found.")
        return value
