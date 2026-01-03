"""
User API views for PostHub.

Views should be THIN - only routing and validation.
Business logic belongs in services.py.
"""

from django.contrib.auth import authenticate

from rest_framework import serializers, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from drf_spectacular.utils import OpenApiResponse, extend_schema, inline_serializer
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from apps.core.permissions import IsAdmin, IsManagerOrAbove

from .selectors import (
    get_all_managers,
    get_all_marketers,
    get_marketers_for_manager,
    get_supervisors_for_marketer,
    get_user_by_id,
)
from .serializers import (
    AssignMarketerSerializer,
    CreateManagerSerializer,
    CreateMarketerSerializer,
    UserRegistrationSerializer,
    UserSerializer,
    UserUpdateSerializer,
)
from .services import manager_create, marketer_create, reassign_supervisor, supervisor_register, user_update
from .utils import clear_auth_cookies, set_auth_cookies


class UserRegistrationView(APIView):
    """
    Register a new supervisor account.

    Creates:
    - User with role=supervisor
    - Organization with trial subscription
    - Auto-assigns to marketer (if available)
    """

    permission_classes = [AllowAny]

    @extend_schema(
        tags=["Auth"],
        request=UserRegistrationSerializer,
        responses={
            201: UserSerializer,
            400: OpenApiResponse(description="Validation error"),
        },
        summary="Register new supervisor",
        description="Register a new supervisor account with organization.",
    )
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = supervisor_register(**serializer.validated_data)

        # Generate JWT tokens (same as login)
        refresh = RefreshToken.for_user(user)
        access_token = str(refresh.access_token)
        refresh_token = str(refresh)

        # Create response with user data
        response = Response(
            {"status": "success", "data": {"user": UserSerializer(user).data}},
            status=status.HTTP_201_CREATED,
        )

        # Set HTTP-only cookies (same as login)
        set_auth_cookies(response, access_token, refresh_token)

        return response


class UserProfileView(APIView):
    """
    Get or update current user's profile.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Auth"],
        responses={200: UserSerializer},
        summary="Get current user profile",
    )
    def get(self, request):
        return Response(UserSerializer(request.user).data)

    @extend_schema(
        tags=["Auth"],
        request=UserUpdateSerializer,
        responses={200: UserSerializer},
        summary="Update current user profile",
    )
    def patch(self, request):
        serializer = UserUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = user_update(user=request.user, **serializer.validated_data)

        return Response(UserSerializer(user).data)


class CreateMarketerView(APIView):
    """
    Create a new marketer.
    Admin or Manager only.
    """

    permission_classes = [IsManagerOrAbove]

    @extend_schema(
        tags=["Users"],
        request=CreateMarketerSerializer,
        responses={
            201: UserSerializer,
            400: OpenApiResponse(description="Validation error"),
            403: OpenApiResponse(description="Permission denied"),
        },
        summary="Create new marketer",
    )
    def post(self, request):
        serializer = CreateMarketerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        # If manager is creating, auto-assign to themselves
        manager = None
        if request.user.is_manager():
            manager = request.user
        elif "manager_id" in data:
            manager = get_user_by_id(user_id=str(data["manager_id"]))

        user = marketer_create(
            email=data["email"],
            password=data["password"],
            first_name=data.get("first_name", ""),
            last_name=data.get("last_name", ""),
            manager=manager,
        )

        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class CreateManagerView(APIView):
    """
    Create a new manager.
    Admin only.
    """

    permission_classes = [IsAdmin]

    @extend_schema(
        tags=["Users"],
        request=CreateManagerSerializer,
        responses={
            201: UserSerializer,
            400: OpenApiResponse(description="Validation error"),
            403: OpenApiResponse(description="Permission denied"),
        },
        summary="Create new manager",
    )
    def post(self, request):
        serializer = CreateManagerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = manager_create(**serializer.validated_data)

        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class MarketerListView(APIView):
    """
    List marketers.
    Admin sees all, Manager sees their team.
    """

    permission_classes = [IsManagerOrAbove]

    @extend_schema(
        tags=["Users"],
        responses={200: UserSerializer(many=True)},
        summary="List marketers",
    )
    def get(self, request):
        if request.user.is_admin():
            marketers = get_all_marketers()
        else:
            marketers = get_marketers_for_manager(manager=request.user)

        return Response(UserSerializer(marketers, many=True).data)


class ManagerListView(APIView):
    """
    List all managers.
    Admin only.
    """

    permission_classes = [IsAdmin]

    @extend_schema(
        tags=["Users"],
        responses={200: UserSerializer(many=True)},
        summary="List managers",
    )
    def get(self, request):
        managers = get_all_managers()
        return Response(UserSerializer(managers, many=True).data)


class AssignMarketerView(APIView):
    """
    Assign or reassign a supervisor to a marketer.
    Admin only.
    """

    permission_classes = [IsAdmin]

    @extend_schema(
        tags=["Users"],
        request=AssignMarketerSerializer,
        responses={
            200: UserSerializer,
            400: OpenApiResponse(description="Validation error"),
            404: OpenApiResponse(description="Supervisor not found"),
        },
        summary="Assign supervisor to marketer",
    )
    def post(self, request, supervisor_id):
        supervisor = get_user_by_id(user_id=supervisor_id)
        if not supervisor or not supervisor.is_supervisor():
            return Response({"message": "Supervisor not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = AssignMarketerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        marketer = get_user_by_id(user_id=str(serializer.validated_data["marketer_id"]))

        supervisor = reassign_supervisor(supervisor=supervisor, marketer=marketer)

        return Response(UserSerializer(supervisor).data)


class MySupervisorsView(APIView):
    """
    List supervisors assigned to current marketer.
    Marketer only.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Users"],
        responses={200: UserSerializer(many=True)},
        summary="List my assigned supervisors",
    )
    def get(self, request):
        if not request.user.is_marketer():
            return Response({"message": "Only marketers can access this endpoint"}, status=status.HTTP_403_FORBIDDEN)

        supervisors = get_supervisors_for_marketer(marketer=request.user)
        return Response(UserSerializer(supervisors, many=True).data)


class LoginView(APIView):
    """
    Login with email and password, returns user data and sets HTTP-only cookies.
    """

    permission_classes = [AllowAny]

    @extend_schema(
        tags=["Auth"],
        request=inline_serializer(
            name="LoginRequest",
            fields={
                "email": serializers.EmailField(),
                "password": serializers.CharField(),
            },
        ),
        responses={
            200: UserSerializer,
            401: OpenApiResponse(description="Invalid credentials"),
        },
        summary="Login with HTTP-only cookies",
        description="Authenticate user and set access_token and refresh_token cookies.",
    )
    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response(
                {"status": "error", "code": "VALIDATION_ERROR", "message": "Email and password are required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request, email=email, password=password)

        if not user:
            return Response(
                {"status": "error", "code": "AUTHENTICATION_ERROR", "message": "Invalid credentials"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        access_token = str(refresh.access_token)
        refresh_token = str(refresh)

        # Create response with user data
        response = Response({"status": "success", "data": {"user": UserSerializer(user).data}})

        # Set HTTP-only cookies
        set_auth_cookies(response, access_token, refresh_token)

        return response


class LogoutView(APIView):
    """
    Logout user by clearing authentication cookies.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Auth"],
        responses={
            200: OpenApiResponse(description="Logout successful"),
        },
        summary="Logout and clear cookies",
        description="Clear HTTP-only authentication cookies.",
    )
    def post(self, request):
        response = Response({"status": "success", "message": "Logged out successfully"})

        # Clear HTTP-only cookies
        clear_auth_cookies(response)

        return response


class RefreshTokenView(APIView):
    """
    Refresh access token using refresh token from HTTP-only cookie.
    """

    permission_classes = [AllowAny]

    @extend_schema(
        tags=["Auth"],
        responses={
            200: OpenApiResponse(description="Token refreshed"),
            401: OpenApiResponse(description="Invalid or missing refresh token"),
        },
        summary="Refresh access token",
        description="Generate new access and refresh tokens from refresh token cookie.",
    )
    def post(self, request):
        # Read refresh token from HTTP-only cookie
        refresh_token = request.COOKIES.get("refresh_token")

        if not refresh_token:
            return Response(
                {"status": "error", "code": "AUTHENTICATION_ERROR", "message": "Refresh token not found"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            # Validate refresh token and generate new tokens
            refresh = RefreshToken(refresh_token)
            access_token = str(refresh.access_token)
            new_refresh_token = str(refresh)

            # Create response
            response = Response({"status": "success", "message": "Token refreshed"})

            # Set new HTTP-only cookies
            set_auth_cookies(response, access_token, new_refresh_token)

            return response

        except TokenError:
            return Response(
                {"status": "error", "code": "AUTHENTICATION_ERROR", "message": "Invalid or expired refresh token"},
                status=status.HTTP_401_UNAUTHORIZED,
            )
