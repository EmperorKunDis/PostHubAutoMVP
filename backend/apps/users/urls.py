"""
URL configuration for users app.
"""

from django.urls import path

from .apis import (
    AssignMarketerView,
    CreateManagerView,
    CreateMarketerView,
    LoginView,
    LogoutView,
    ManagerListView,
    MarketerListView,
    MySupervisorsView,
    RefreshTokenView,
    UserProfileView,
    UserRegistrationView,
)

app_name = "users"

urlpatterns = [
    # Auth endpoints with HTTP-only cookies
    path("register/", UserRegistrationView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("refresh/", RefreshTokenView.as_view(), name="token_refresh"),
    path("me/", UserProfileView.as_view(), name="profile"),
    # User management (Admin/Manager)
    path("managers/", ManagerListView.as_view(), name="manager-list"),
    path("managers/create/", CreateManagerView.as_view(), name="manager-create"),
    path("marketers/", MarketerListView.as_view(), name="marketer-list"),
    path("marketers/create/", CreateMarketerView.as_view(), name="marketer-create"),
    # Supervisor assignment
    path("supervisors/<uuid:supervisor_id>/assign-marketer/", AssignMarketerView.as_view(), name="assign-marketer"),
    # Marketer endpoints
    path("my-supervisors/", MySupervisorsView.as_view(), name="my-supervisors"),
]
