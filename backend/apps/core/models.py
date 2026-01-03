"""
Core abstract models for PostHub.

Base classes that provide common functionality across all models:
- TimestampedModel: Adds created_at and updated_at fields
- UUIDModel: Adds UUID primary key
- TenantAwareModel: Adds organization foreign key for multi-tenancy
"""

import uuid

from django.db import models


class TimestampedModel(models.Model):
    """
    Abstract base model that provides created_at and updated_at fields.
    """

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class UUIDModel(models.Model):
    """
    Abstract base model that uses UUID as primary key.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    class Meta:
        abstract = True


class BaseModel(UUIDModel, TimestampedModel):
    """
    Combined base model with UUID primary key and timestamps.
    Use this as the base for most models in the application.
    """

    class Meta:
        abstract = True


class TenantBaseModel(BaseModel):
    """
    Abstract model that enforces tenant (Organization) isolation.
    All content-related models should inherit from this.

    IMPORTANT: Always filter QuerySets by organization for tenant isolation!
    """

    organization = models.ForeignKey(
        "organizations.Organization",
        on_delete=models.CASCADE,
        related_name="%(class)ss",
    )

    class Meta:
        abstract = True
