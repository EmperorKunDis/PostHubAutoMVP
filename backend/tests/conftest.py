"""
Pytest fixtures for PostHub backend tests.

This file contains shared fixtures that are available across all tests.
"""

from rest_framework.test import APIClient

import pytest

from tests.factories import (
    BlogPostFactory,
    CompanyDNAFactory,
    CompanyFactory,
    OrganizationFactory,
    PersonaFactory,
    SocialPostFactory,
    TopicFactory,
    UserFactory,
)

# =============================================================================
# API CLIENT FIXTURES
# =============================================================================


@pytest.fixture
def api_client():
    """Return an unauthenticated API client."""
    return APIClient()


@pytest.fixture
def authenticated_client(api_client, supervisor_user):
    """Return an API client authenticated as a supervisor."""
    api_client.force_authenticate(user=supervisor_user)
    return api_client


@pytest.fixture
def admin_client(api_client, admin_user):
    """Return an API client authenticated as an admin."""
    api_client.force_authenticate(user=admin_user)
    return api_client


@pytest.fixture
def manager_client(api_client, manager_user):
    """Return an API client authenticated as a manager."""
    api_client.force_authenticate(user=manager_user)
    return api_client


@pytest.fixture
def marketer_client(api_client, marketer_user):
    """Return an API client authenticated as a marketer."""
    api_client.force_authenticate(user=marketer_user)
    return api_client


# =============================================================================
# USER FIXTURES
# =============================================================================


@pytest.fixture
def admin_user(db):
    """Create an admin user."""
    return UserFactory(role="admin", is_staff=True)


@pytest.fixture
def manager_user(db):
    """Create a manager user."""
    return UserFactory(role="manager")


@pytest.fixture
def marketer_user(db, manager_user):
    """Create a marketer user under a manager."""
    return UserFactory(role="marketer", manager=manager_user)


@pytest.fixture
def supervisor_user(db):
    """Create a supervisor user with organization."""
    user = UserFactory(role="supervisor")
    org = OrganizationFactory(owner=user)
    user.organization = org
    user.save()
    return user


@pytest.fixture
def supervisor_with_marketer(db, marketer_user):
    """Create a supervisor with assigned marketer."""
    user = UserFactory(role="supervisor", assigned_marketer=marketer_user)
    org = OrganizationFactory(owner=user)
    user.organization = org
    user.save()
    return user


# =============================================================================
# ORGANIZATION FIXTURES
# =============================================================================


@pytest.fixture
def organization(db, supervisor_user):
    """Return the supervisor's organization."""
    return supervisor_user.organization


@pytest.fixture
def trial_organization(db):
    """Create an organization on trial."""
    user = UserFactory(role="supervisor")
    org = OrganizationFactory(
        owner=user,
        subscription_plan="trial",
        subscription_status="trialing",
    )
    user.organization = org
    user.save()
    return org


@pytest.fixture
def basic_organization(db):
    """Create an organization on basic plan."""
    user = UserFactory(role="supervisor")
    org = OrganizationFactory(
        owner=user,
        subscription_plan="basic",
        subscription_status="active",
        max_companies=1,
    )
    user.organization = org
    user.save()
    return org


@pytest.fixture
def pro_organization(db):
    """Create an organization on pro plan."""
    user = UserFactory(role="supervisor")
    org = OrganizationFactory(
        owner=user,
        subscription_plan="pro",
        subscription_status="active",
        max_companies=2,
    )
    user.organization = org
    user.save()
    return org


@pytest.fixture
def ultimate_organization(db):
    """Create an organization on ultimate plan."""
    user = UserFactory(role="supervisor")
    org = OrganizationFactory(
        owner=user,
        subscription_plan="ultimate",
        subscription_status="active",
        max_companies=3,
    )
    user.organization = org
    user.save()
    return org


# =============================================================================
# COMPANY FIXTURES
# =============================================================================


@pytest.fixture
def company(db, organization):
    """Create a company for the default organization."""
    return CompanyFactory(organization=organization)


@pytest.fixture
def company_with_dna(db, organization):
    """Create a company with DNA."""
    company = CompanyFactory(organization=organization)
    CompanyDNAFactory(company=company)
    return company


@pytest.fixture
def active_company(db, organization):
    """Create an active company (completed onboarding)."""
    return CompanyFactory(
        organization=organization,
        status="active",
        onboarding_completed=True,
    )


# =============================================================================
# PERSONA FIXTURES
# =============================================================================


@pytest.fixture
def persona(db, company):
    """Create a persona for the default company."""
    return PersonaFactory(company=company)


@pytest.fixture
def active_persona(db, company):
    """Create an active, selected persona."""
    return PersonaFactory(
        company=company,
        status="active",
        is_selected=True,
    )


@pytest.fixture
def multiple_personas(db, company):
    """Create multiple personas for a company."""
    return [
        PersonaFactory(company=company, name="Persona 1", archetype="sage"),
        PersonaFactory(company=company, name="Persona 2", archetype="hero"),
        PersonaFactory(company=company, name="Persona 3", archetype="creator"),
    ]


# =============================================================================
# CONTENT FIXTURES
# =============================================================================


@pytest.fixture
def topic(db, company, active_persona):
    """Create a topic for the company."""
    return TopicFactory(company=company, persona=active_persona)


@pytest.fixture
def approved_topic(db, company, active_persona, supervisor_user):
    """Create an approved topic."""
    return TopicFactory(
        company=company,
        persona=active_persona,
        status="approved",
        approved_by=supervisor_user,
    )


@pytest.fixture
def blog_post(db, company, active_persona, approved_topic):
    """Create a blog post."""
    return BlogPostFactory(
        company=company,
        persona=active_persona,
        topic=approved_topic,
    )


@pytest.fixture
def approved_blog_post(db, company, active_persona, approved_topic, supervisor_user):
    """Create an approved blog post."""
    return BlogPostFactory(
        company=company,
        persona=active_persona,
        topic=approved_topic,
        status="approved",
        approved_by=supervisor_user,
    )


@pytest.fixture
def social_post(db, company, approved_blog_post):
    """Create a social post."""
    return SocialPostFactory(company=company, blog_post=approved_blog_post)


# =============================================================================
# HELPER FIXTURES
# =============================================================================


@pytest.fixture
def supervisor_with_company(db, supervisor_user, company):
    """Return supervisor user and their company."""
    return supervisor_user, company


@pytest.fixture
def full_content_setup(db, supervisor_user, active_company, active_persona, approved_topic, approved_blog_post):
    """Create a complete content setup with company, persona, topic, and blog post."""
    return {
        "user": supervisor_user,
        "company": active_company,
        "persona": active_persona,
        "topic": approved_topic,
        "blog_post": approved_blog_post,
    }
