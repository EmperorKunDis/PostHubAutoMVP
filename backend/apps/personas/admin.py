"""Persona admin configuration."""

from django.contrib import admin

from .models import Persona


@admin.register(Persona)
class PersonaAdmin(admin.ModelAdmin):
    """Admin for Persona model."""

    list_display = [
        "name",
        "company",
        "status",
        "archetype",
        "is_selected",
        "created_at",
    ]
    list_filter = [
        "status",
        "archetype",
        "is_selected",
        "is_ai_generated",
    ]
    search_fields = [
        "name",
        "bio",
        "company__name",
    ]
    readonly_fields = [
        "id",
        "created_at",
        "updated_at",
        "generation_prompt",
        "generation_model",
    ]
    raw_id_fields = ["company"]
    ordering = ["-created_at"]
