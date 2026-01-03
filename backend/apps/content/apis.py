"""
Content API views for PostHub.

ViewSets are THIN - only routing and validation.
Business logic is in services.py.
"""

from django.shortcuts import get_object_or_404

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.companies.models import Company
from apps.core.pagination import StandardPagePagination
from apps.personas.models import Persona
from apps.users.models import UserRole

from .selectors import (
    get_blog_post_by_id,
    get_blog_post_by_slug,
    get_blog_posts_for_company,
    get_content_stats_for_company,
    get_content_versions,
    get_pending_approvals_count,
    get_pending_blog_posts_for_company,
    get_pending_social_posts_for_company,
    get_pending_topics_for_company,
    get_scheduled_social_posts,
    get_social_post_by_id,
    get_social_posts_for_blog_post,
    get_social_posts_for_company,
    get_template_by_id,
    get_templates_for_company,
    get_topic_by_id,
    get_topics_for_company,
)
from .serializers import (
    BlogPostCreateSerializer,
    BlogPostListSerializer,
    BlogPostPublishSerializer,
    BlogPostRegenerateSerializer,
    BlogPostRejectSerializer,
    BlogPostSerializer,
    BlogPostUpdateSerializer,
    ContentStatsSerializer,
    ContentTemplateCreateSerializer,
    ContentTemplateListSerializer,
    ContentTemplateSerializer,
    ContentTemplateUpdateSerializer,
    ContentVersionListSerializer,
    ContentVersionSerializer,
    PendingApprovalsSerializer,
    SocialPostCreateSerializer,
    SocialPostListSerializer,
    SocialPostPublishSerializer,
    SocialPostRejectSerializer,
    SocialPostSerializer,
    SocialPostUpdateSerializer,
    TopicCreateSerializer,
    TopicListSerializer,
    TopicRejectSerializer,
    TopicSerializer,
    TopicUpdateSerializer,
)
from .services import (
    blog_post_approve,
    blog_post_create,
    blog_post_mark_published,
    blog_post_reject,
    blog_post_submit_for_approval,
    blog_post_update,
    content_template_create,
    content_template_delete,
    content_template_update,
    delete_blog_post,
    delete_social_post,
    delete_topic,
    get_version_by_id,
    restore_blog_post_version,
    restore_social_post_version,
    social_post_approve,
    social_post_create,
    social_post_mark_published,
    social_post_reject,
    social_post_submit_for_approval,
    social_post_update,
    topic_approve,
    topic_create,
    topic_reject,
    topic_submit_for_approval,
    topic_update,
)


class ContentViewSetMixin:
    """
    Mixin providing common company access logic for content ViewSets.

    All content belongs to a COMPANY, not Organization directly.
    Always filter by company for tenant isolation.
    """

    def _get_company(self, request) -> Company | None:
        """Get company from query param, with access check."""
        company_id = request.query_params.get("companyId")
        if not company_id:
            return None

        user = request.user

        # Supervisor can only access their own companies
        if user.role == UserRole.SUPERVISOR:
            return get_object_or_404(Company, id=company_id, organization=user.organization)

        # Marketer can access assigned supervisors' companies
        elif user.role == UserRole.MARKETER:
            org_ids = user.assigned_supervisors.values_list("organization_id", flat=True)
            return get_object_or_404(Company, id=company_id, organization_id__in=org_ids)

        # Manager/Admin can access all
        elif user.role in [UserRole.MANAGER, UserRole.ADMIN]:
            return get_object_or_404(Company, id=company_id)

        return None

    def _require_company(self, request) -> tuple[Company | None, Response | None]:
        """
        Get company or return error response.

        Returns:
            Tuple of (company, error_response). If company is None, error_response contains the error.
        """
        company = self._get_company(request)
        if not company:
            return None, Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return company, None


class TopicViewSet(ContentViewSetMixin, viewsets.ViewSet):
    """
    ViewSet for managing topics.

    Topics are monthly content ideas for personas.
    """

    permission_classes = [IsAuthenticated]
    pagination_class = StandardPagePagination

    def list(self, request):
        """List topics for a company with pagination."""
        company, error = self._require_company(request)
        if error:
            return error

        # Optional filters
        status_filter = request.query_params.get("status")
        month = request.query_params.get("month")
        persona_id = request.query_params.get("personaId")

        persona = None
        if persona_id:
            persona = get_object_or_404(Persona, id=persona_id, company=company)

        topics = get_topics_for_company(
            company=company,
            status=status_filter,
            month=month,
            persona=persona,
        )

        # Apply pagination
        paginator = self.pagination_class()
        page = paginator.paginate_queryset(topics, request)
        if page is not None:
            serializer = TopicListSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)

        serializer = TopicListSerializer(topics, many=True)
        return Response({"status": "success", "data": serializer.data, "meta": {"count": topics.count()}})

    def retrieve(self, request, pk=None):
        """Get a specific topic."""
        company, error = self._require_company(request)
        if error:
            return error

        topic = get_topic_by_id(topic_id=pk, company=company)
        serializer = TopicSerializer(topic)
        return Response({"status": "success", "data": serializer.data})

    def create(self, request):
        """Create a new topic."""
        company, error = self._require_company(request)
        if error:
            return error

        serializer = TopicCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        persona = get_object_or_404(Persona, id=data["personaId"], company=company)

        topic = topic_create(
            company=company,
            persona=persona,
            title=data["title"],
            month=data["month"],
            description=data.get("description", ""),
            keywords=data.get("keywords"),
            week_number=data.get("week_number"),
            is_ai_generated=False,
        )

        return Response({"status": "success", "data": TopicSerializer(topic).data}, status=status.HTTP_201_CREATED)

    def update(self, request, pk=None):
        """Update a topic."""
        company, error = self._require_company(request)
        if error:
            return error

        topic = get_topic_by_id(topic_id=pk, company=company)
        serializer = TopicUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        topic = topic_update(topic=topic, **serializer.validated_data)

        return Response({"status": "success", "data": TopicSerializer(topic).data})

    def partial_update(self, request, pk=None):
        """Partial update a topic."""
        return self.update(request, pk)

    def destroy(self, request, pk=None):
        """Delete a topic."""
        company, error = self._require_company(request)
        if error:
            return error

        topic = get_topic_by_id(topic_id=pk, company=company)
        delete_topic(topic=topic)

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        """Approve a topic."""
        company, error = self._require_company(request)
        if error:
            return error

        topic = get_topic_by_id(topic_id=pk, company=company)
        topic = topic_approve(topic=topic, approved_by=request.user)

        return Response({"status": "success", "data": TopicSerializer(topic).data})

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        """Reject a topic."""
        company, error = self._require_company(request)
        if error:
            return error

        topic = get_topic_by_id(topic_id=pk, company=company)
        serializer = TopicRejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        topic = topic_reject(topic=topic, rejected_by=request.user, reason=serializer.validated_data.get("reason", ""))

        return Response({"status": "success", "data": TopicSerializer(topic).data})

    @action(detail=True, methods=["post"], url_path="submit-for-approval")
    def submit_for_approval(self, request, pk=None):
        """Submit a topic for approval."""
        company, error = self._require_company(request)
        if error:
            return error

        topic = get_topic_by_id(topic_id=pk, company=company)
        topic = topic_submit_for_approval(topic=topic)

        return Response({"status": "success", "data": TopicSerializer(topic).data})

    @action(detail=False, methods=["get"])
    def pending(self, request):
        """Get topics pending approval."""
        company, error = self._require_company(request)
        if error:
            return error

        topics = get_pending_topics_for_company(company=company)
        serializer = TopicListSerializer(topics, many=True)

        return Response({"status": "success", "data": serializer.data, "meta": {"count": topics.count()}})


class BlogPostViewSet(ContentViewSetMixin, viewsets.ViewSet):
    """
    ViewSet for managing blog posts.

    Blog posts are long-form content generated from topics.
    """

    permission_classes = [IsAuthenticated]
    pagination_class = StandardPagePagination

    def list(self, request):
        """List blog posts for a company with pagination."""
        company, error = self._require_company(request)
        if error:
            return error

        # Optional filters
        status_filter = request.query_params.get("status")
        persona_id = request.query_params.get("personaId")

        persona = None
        if persona_id:
            persona = get_object_or_404(Persona, id=persona_id, company=company)

        blog_posts = get_blog_posts_for_company(
            company=company,
            status=status_filter,
            persona=persona,
        )

        # Apply pagination
        paginator = self.pagination_class()
        page = paginator.paginate_queryset(blog_posts, request)
        if page is not None:
            serializer = BlogPostListSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)

        serializer = BlogPostListSerializer(blog_posts, many=True)
        return Response({"status": "success", "data": serializer.data, "meta": {"count": blog_posts.count()}})

    def retrieve(self, request, pk=None):
        """Get a specific blog post."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        serializer = BlogPostSerializer(blog_post)
        return Response({"status": "success", "data": serializer.data})

    def create(self, request):
        """Create a new blog post."""
        company, error = self._require_company(request)
        if error:
            return error

        serializer = BlogPostCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        topic = get_topic_by_id(topic_id=data["topicId"], company=company)
        persona = get_object_or_404(Persona, id=data["personaId"], company=company)

        blog_post = blog_post_create(
            company=company,
            topic=topic,
            persona=persona,
            title=data["title"],
            content=data["content"],
            excerpt=data.get("excerpt", ""),
            meta_title=data.get("meta_title", ""),
            meta_description=data.get("meta_description", ""),
            keywords=data.get("keywords"),
        )

        return Response(
            {"status": "success", "data": BlogPostSerializer(blog_post).data}, status=status.HTTP_201_CREATED
        )

    def update(self, request, pk=None):
        """Update a blog post."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        serializer = BlogPostUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        blog_post = blog_post_update(
            blog_post=blog_post,
            title=data.get("title"),
            content=data.get("content"),
            excerpt=data.get("excerpt"),
            meta_title=data.get("meta_title"),
            meta_description=data.get("meta_description"),
            keywords=data.get("keywords"),
            edited_by=request.user,
            edit_notes=data.get("edit_notes", ""),
        )

        return Response({"status": "success", "data": BlogPostSerializer(blog_post).data})

    def partial_update(self, request, pk=None):
        """Partial update a blog post."""
        return self.update(request, pk)

    def destroy(self, request, pk=None):
        """Delete a blog post."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        delete_blog_post(blog_post=blog_post)

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        """Approve a blog post."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        blog_post = blog_post_approve(blog_post=blog_post, approved_by=request.user)

        return Response({"status": "success", "data": BlogPostSerializer(blog_post).data})

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        """Reject a blog post."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        serializer = BlogPostRejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        blog_post = blog_post_reject(
            blog_post=blog_post, rejected_by=request.user, reason=serializer.validated_data.get("reason", "")
        )

        return Response({"status": "success", "data": BlogPostSerializer(blog_post).data})

    @action(detail=True, methods=["post"], url_path="submit-for-approval")
    def submit_for_approval(self, request, pk=None):
        """Submit a blog post for approval."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        blog_post = blog_post_submit_for_approval(blog_post=blog_post)

        return Response({"status": "success", "data": BlogPostSerializer(blog_post).data})

    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        """Mark a blog post as published."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        serializer = BlogPostPublishSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        blog_post = blog_post_mark_published(
            blog_post=blog_post, published_url=serializer.validated_data.get("published_url", "")
        )

        return Response({"status": "success", "data": BlogPostSerializer(blog_post).data})

    @action(detail=False, methods=["get"])
    def pending(self, request):
        """Get blog posts pending approval."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_posts = get_pending_blog_posts_for_company(company=company)
        serializer = BlogPostListSerializer(blog_posts, many=True)

        return Response({"status": "success", "data": serializer.data, "meta": {"count": blog_posts.count()}})

    @action(detail=False, methods=["get"], url_path="by-slug/(?P<slug>[^/.]+)")
    def by_slug(self, request, slug=None):
        """Get a blog post by slug."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_slug(slug=slug, company=company)
        serializer = BlogPostSerializer(blog_post)

        return Response({"status": "success", "data": serializer.data})

    @action(detail=True, methods=["get"])
    def versions(self, request, pk=None):
        """Get version history for a blog post."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        versions = get_content_versions(content_type="blog_post", content_id=blog_post.id)
        serializer = ContentVersionListSerializer(versions, many=True)

        return Response({"status": "success", "data": serializer.data, "meta": {"count": versions.count()}})

    @action(detail=True, methods=["get"], url_path="versions/(?P<version_id>[^/.]+)")
    def version_detail(self, request, pk=None, version_id=None):
        """Get a specific version of a blog post."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        version = get_version_by_id(content_type="blog_post", content_id=blog_post.id, version_id=version_id)

        if not version:
            return Response(
                {
                    "status": "error",
                    "code": "NOT_FOUND",
                    "message": "Version not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = ContentVersionSerializer(version)
        return Response({"status": "success", "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="restore/(?P<version_id>[^/.]+)")
    def restore(self, request, pk=None, version_id=None):
        """Restore a blog post to a previous version."""
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)
        version = get_version_by_id(content_type="blog_post", content_id=blog_post.id, version_id=version_id)

        if not version:
            return Response(
                {
                    "status": "error",
                    "code": "NOT_FOUND",
                    "message": "Version not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        blog_post = restore_blog_post_version(blog_post=blog_post, version=version, restored_by=request.user)

        return Response(
            {
                "status": "success",
                "data": BlogPostSerializer(blog_post).data,
                "message": f"Restored to version {version.version_number}",
            }
        )

    @action(detail=True, methods=["post"])
    def regenerate(self, request, pk=None):
        """
        Regenerate a blog post using AI.

        Creates an AI job to regenerate the blog post content.
        Returns 202 Accepted with job ID for status polling.
        """
        company, error = self._require_company(request)
        if error:
            return error

        blog_post = get_blog_post_by_id(blog_post_id=pk, company=company)

        serializer = BlogPostRegenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        # Create AI job for regeneration
        from apps.ai_gateway.models import AIJob, JobType
        from apps.ai_gateway.tasks import regenerate_blogpost_task

        job = AIJob.objects.create(
            company=company,
            created_by=request.user,
            job_type=JobType.GENERATE_BLOGPOST,
            input_data={
                "blog_post_id": str(blog_post.id),
                "topic_id": str(blog_post.topic_id),
                "feedback": data.get("feedback", ""),
                "preserve_title": data.get("preserveTitle", False),
                "preserve_excerpt": data.get("preserveExcerpt", False),
                "is_regeneration": True,
            },
        )

        regenerate_blogpost_task.delay(str(job.id))

        return Response(
            {
                "status": "success",
                "data": {
                    "jobId": str(job.id),
                    "status": job.status,
                },
                "message": "Blog post regeneration job started",
            },
            status=status.HTTP_202_ACCEPTED,
        )


class SocialPostViewSet(ContentViewSetMixin, viewsets.ViewSet):
    """
    ViewSet for managing social posts.

    Social posts are platform-specific content derived from blog posts.
    """

    permission_classes = [IsAuthenticated]
    pagination_class = StandardPagePagination

    def list(self, request):
        """List social posts for a company with pagination."""
        company, error = self._require_company(request)
        if error:
            return error

        # Optional filters
        status_filter = request.query_params.get("status")
        platform = request.query_params.get("platform")
        blog_post_id = request.query_params.get("blogPostId")

        if blog_post_id:
            blog_post = get_blog_post_by_id(blog_post_id=blog_post_id, company=company)
            social_posts = get_social_posts_for_blog_post(blog_post=blog_post)
        else:
            social_posts = get_social_posts_for_company(
                company=company,
                status=status_filter,
                platform=platform,
            )

        # Apply pagination
        paginator = self.pagination_class()
        page = paginator.paginate_queryset(social_posts, request)
        if page is not None:
            serializer = SocialPostListSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)

        serializer = SocialPostListSerializer(social_posts, many=True)
        return Response({"status": "success", "data": serializer.data, "meta": {"count": social_posts.count()}})

    def retrieve(self, request, pk=None):
        """Get a specific social post."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        serializer = SocialPostSerializer(social_post)
        return Response({"status": "success", "data": serializer.data})

    def create(self, request):
        """Create a new social post."""
        company, error = self._require_company(request)
        if error:
            return error

        serializer = SocialPostCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        blog_post = get_blog_post_by_id(blog_post_id=data["blogPostId"], company=company)

        social_post = social_post_create(
            company=company,
            blog_post=blog_post,
            platform=data["platform"],
            content=data["content"],
            hashtags=data.get("hashtags"),
            call_to_action=data.get("call_to_action", ""),
            scheduled_at=data.get("scheduled_at"),
        )

        return Response(
            {"status": "success", "data": SocialPostSerializer(social_post).data}, status=status.HTTP_201_CREATED
        )

    def update(self, request, pk=None):
        """Update a social post."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        serializer = SocialPostUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        social_post = social_post_update(
            social_post=social_post,
            content=data.get("content"),
            hashtags=data.get("hashtags"),
            call_to_action=data.get("call_to_action"),
            scheduled_at=data.get("scheduled_at"),
            edited_by=request.user,
            edit_notes=data.get("edit_notes", ""),
        )

        return Response({"status": "success", "data": SocialPostSerializer(social_post).data})

    def partial_update(self, request, pk=None):
        """Partial update a social post."""
        return self.update(request, pk)

    def destroy(self, request, pk=None):
        """Delete a social post."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        delete_social_post(social_post=social_post)

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        """Approve a social post."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        social_post = social_post_approve(social_post=social_post, approved_by=request.user)

        return Response({"status": "success", "data": SocialPostSerializer(social_post).data})

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        """Reject a social post."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        serializer = SocialPostRejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        social_post = social_post_reject(
            social_post=social_post, rejected_by=request.user, reason=serializer.validated_data.get("reason", "")
        )

        return Response({"status": "success", "data": SocialPostSerializer(social_post).data})

    @action(detail=True, methods=["post"], url_path="submit-for-approval")
    def submit_for_approval(self, request, pk=None):
        """Submit a social post for approval."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        social_post = social_post_submit_for_approval(social_post=social_post)

        return Response({"status": "success", "data": SocialPostSerializer(social_post).data})

    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        """Mark a social post as published."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        serializer = SocialPostPublishSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        social_post = social_post_mark_published(
            social_post=social_post,
            published_url=serializer.validated_data.get("published_url", ""),
            external_post_id=serializer.validated_data.get("external_post_id", ""),
        )

        return Response({"status": "success", "data": SocialPostSerializer(social_post).data})

    @action(detail=False, methods=["get"])
    def pending(self, request):
        """Get social posts pending approval."""
        company, error = self._require_company(request)
        if error:
            return error

        social_posts = get_pending_social_posts_for_company(company=company)
        serializer = SocialPostListSerializer(social_posts, many=True)

        return Response({"status": "success", "data": serializer.data, "meta": {"count": social_posts.count()}})

    @action(detail=False, methods=["get"])
    def scheduled(self, request):
        """Get scheduled social posts."""
        company, error = self._require_company(request)
        if error:
            return error

        platform = request.query_params.get("platform")
        social_posts = get_scheduled_social_posts(company=company, platform=platform)
        serializer = SocialPostListSerializer(social_posts, many=True)

        return Response({"status": "success", "data": serializer.data, "meta": {"count": social_posts.count()}})

    @action(detail=True, methods=["get"])
    def versions(self, request, pk=None):
        """Get version history for a social post."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        versions = get_content_versions(content_type="social_post", content_id=social_post.id)
        serializer = ContentVersionListSerializer(versions, many=True)

        return Response({"status": "success", "data": serializer.data, "meta": {"count": versions.count()}})

    @action(detail=True, methods=["get"], url_path="versions/(?P<version_id>[^/.]+)")
    def version_detail(self, request, pk=None, version_id=None):
        """Get a specific version of a social post."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        version = get_version_by_id(content_type="social_post", content_id=social_post.id, version_id=version_id)

        if not version:
            return Response(
                {
                    "status": "error",
                    "code": "NOT_FOUND",
                    "message": "Version not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = ContentVersionSerializer(version)
        return Response({"status": "success", "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="restore/(?P<version_id>[^/.]+)")
    def restore(self, request, pk=None, version_id=None):
        """Restore a social post to a previous version."""
        company, error = self._require_company(request)
        if error:
            return error

        social_post = get_social_post_by_id(social_post_id=pk, company=company)
        version = get_version_by_id(content_type="social_post", content_id=social_post.id, version_id=version_id)

        if not version:
            return Response(
                {
                    "status": "error",
                    "code": "NOT_FOUND",
                    "message": "Version not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        social_post = restore_social_post_version(social_post=social_post, version=version, restored_by=request.user)

        return Response(
            {
                "status": "success",
                "data": SocialPostSerializer(social_post).data,
                "message": f"Restored to version {version.version_number}",
            }
        )


class ContentStatsView(ContentViewSetMixin, APIView):
    """
    API view for content statistics.

    Returns dashboard-friendly statistics for a company.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get content statistics for a company."""
        company, error = self._require_company(request)
        if error:
            return error

        stats = get_content_stats_for_company(company=company)
        serializer = ContentStatsSerializer(stats)

        return Response({"status": "success", "data": serializer.data})


class PendingApprovalsView(ContentViewSetMixin, APIView):
    """
    API view for pending approvals count.

    Returns quick count of items pending approval.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get pending approvals count for a company."""
        company, error = self._require_company(request)
        if error:
            return error

        counts = get_pending_approvals_count(company=company)
        serializer = PendingApprovalsSerializer(counts)

        return Response({"status": "success", "data": serializer.data})


class ContentTemplateViewSet(ContentViewSetMixin, viewsets.ViewSet):
    """
    ViewSet for managing content templates.

    Templates provide structured content generation with sections,
    placeholders, and tone guidance.

    Access Rules:
    - All authenticated users can view templates (default + company-specific)
    - Only supervisors can create, update, or delete custom templates
    - Default templates cannot be modified or deleted
    """

    permission_classes = [IsAuthenticated]

    def _is_supervisor(self, request) -> bool:
        """Check if the current user is a supervisor."""
        return request.user.role == UserRole.SUPERVISOR

    def _require_supervisor(self, request) -> Response | None:
        """Return error response if user is not a supervisor."""
        if not self._is_supervisor(request):
            return Response(
                {
                    "status": "error",
                    "code": "FORBIDDEN",
                    "message": "Only supervisors can perform this action",
                },
                status=status.HTTP_403_FORBIDDEN,
            )
        return None

    def list(self, request):
        """
        List content templates.

        Returns default templates + templates for the user's company.
        Optional filters: templateType
        """
        company, error = self._require_company(request)
        if error:
            return error

        template_type = request.query_params.get("templateType")

        templates = get_templates_for_company(
            company=company,
            template_type=template_type,
        )

        serializer = ContentTemplateListSerializer(templates, many=True)
        return Response(
            {
                "status": "success",
                "data": serializer.data,
                "meta": {"count": templates.count()},
            }
        )

    def retrieve(self, request, pk=None):
        """Get a specific content template."""
        company, error = self._require_company(request)
        if error:
            return error

        template = get_template_by_id(template_id=pk, company=company)
        serializer = ContentTemplateSerializer(template)
        return Response({"status": "success", "data": serializer.data})

    def create(self, request):
        """
        Create a new custom content template.

        Only supervisors can create templates.
        Templates are automatically associated with the user's company.
        """
        # Check supervisor permission
        error = self._require_supervisor(request)
        if error:
            return error

        company, error = self._require_company(request)
        if error:
            return error

        serializer = ContentTemplateCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        template = content_template_create(
            company=company,
            name=data["name"],
            template_type=data["template_type"],
            description=data.get("description", ""),
            structure=data.get("structure"),
            tone_guidance=data.get("tone_guidance", ""),
        )

        return Response(
            {"status": "success", "data": ContentTemplateSerializer(template).data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, pk=None):
        """
        Update a content template.

        Only supervisors can update templates.
        Default templates cannot be updated.
        """
        # Check supervisor permission
        error = self._require_supervisor(request)
        if error:
            return error

        company, error = self._require_company(request)
        if error:
            return error

        template = get_template_by_id(template_id=pk, company=company)

        # Check if this is a default template
        if template.is_default:
            return Response(
                {
                    "status": "error",
                    "code": "FORBIDDEN",
                    "message": "Default templates cannot be modified",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        # Check if template belongs to this company
        if template.company_id != company.id:
            return Response(
                {
                    "status": "error",
                    "code": "FORBIDDEN",
                    "message": "You can only update templates belonging to your company",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ContentTemplateUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        template = content_template_update(
            template=template,
            name=data.get("name"),
            template_type=data.get("template_type"),
            description=data.get("description"),
            structure=data.get("structure"),
            tone_guidance=data.get("tone_guidance"),
        )

        return Response({"status": "success", "data": ContentTemplateSerializer(template).data})

    def partial_update(self, request, pk=None):
        """Partial update a content template."""
        return self.update(request, pk)

    def destroy(self, request, pk=None):
        """
        Delete a content template.

        Only supervisors can delete templates.
        Default templates cannot be deleted.
        """
        # Check supervisor permission
        error = self._require_supervisor(request)
        if error:
            return error

        company, error = self._require_company(request)
        if error:
            return error

        template = get_template_by_id(template_id=pk, company=company)

        # Check if this is a default template
        if template.is_default:
            return Response(
                {
                    "status": "error",
                    "code": "FORBIDDEN",
                    "message": "Default templates cannot be deleted",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        # Check if template belongs to this company
        if template.company_id != company.id:
            return Response(
                {
                    "status": "error",
                    "code": "FORBIDDEN",
                    "message": "You can only delete templates belonging to your company",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        content_template_delete(template=template)

        return Response(status=status.HTTP_204_NO_CONTENT)
