"""Persona URL configuration."""

from django.urls import include, path

from rest_framework.routers import DefaultRouter

from .apis import PersonaViewSet

router = DefaultRouter()
router.register("", PersonaViewSet, basename="personas")

urlpatterns = [
    path("", include(router.urls)),
]
