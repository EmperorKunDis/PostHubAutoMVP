"""
URL configuration for Content API.

Topics, BlogPosts, SocialPosts, and ContentTemplates endpoints.
"""

from django.urls import include, path

from rest_framework.routers import DefaultRouter

from .apis import (
    BlogPostViewSet,
    ContentStatsView,
    ContentTemplateViewSet,
    PendingApprovalsView,
    SocialPostViewSet,
    TopicViewSet,
)

app_name = "content"

router = DefaultRouter()
router.register("topics", TopicViewSet, basename="topic")
router.register("blog-posts", BlogPostViewSet, basename="blog-post")
router.register("social-posts", SocialPostViewSet, basename="social-post")
router.register("templates", ContentTemplateViewSet, basename="template")

urlpatterns = [
    path("", include(router.urls)),
    path("stats/", ContentStatsView.as_view(), name="content-stats"),
    path("pending-approvals/", PendingApprovalsView.as_view(), name="pending-approvals"),
]
