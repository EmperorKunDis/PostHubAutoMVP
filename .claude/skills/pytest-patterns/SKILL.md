# SKILL: Pytest Patterns

## Overview

PostHub backend testy používají pytest s factory_boy pro test data.

---

## Struktura testů

```
backend/
├── tests/
│   ├── conftest.py          # Shared fixtures
│   ├── factories.py         # Factory Boy factories
│   │
│   ├── unit/
│   │   ├── test_services/
│   │   │   ├── test_company_services.py
│   │   │   └── test_persona_services.py
│   │   └── test_models/
│   │       └── test_company_model.py
│   │
│   └── integration/
│       ├── test_company_api.py
│       └── test_auth_api.py
```

---

## Fixtures (conftest.py)

```python
# tests/conftest.py

import pytest
from rest_framework.test import APIClient
from tests.factories import (
    UserFactory,
    OrganizationFactory,
    CompanyFactory,
    PersonaFactory,
)


@pytest.fixture
def api_client():
    """Neautentizovaný API client."""
    return APIClient()


@pytest.fixture
def admin_user(db):
    """Admin user."""
    return UserFactory(role='admin')


@pytest.fixture
def manager_user(db):
    """Manager user."""
    return UserFactory(role='manager')


@pytest.fixture
def marketer_user(db, manager_user):
    """Marketer přiřazený k managerovi."""
    return UserFactory(role='marketer', manager=manager_user)


@pytest.fixture
def supervisor_user(db, marketer_user):
    """
    Supervisor s organizací a přiřazeným marketerem.
    Toto je typický setup pro většinu testů.
    """
    user = UserFactory(role='supervisor', assigned_marketer=marketer_user)
    org = OrganizationFactory(owner=user)
    user.organization = org
    user.save()
    return user


@pytest.fixture
def supervisor_with_company(db, supervisor_user):
    """Supervisor s jednou firmou."""
    company = CompanyFactory(organization=supervisor_user.organization)
    return supervisor_user, company


@pytest.fixture
def authenticated_client(api_client, supervisor_user):
    """Autentizovaný client jako supervisor."""
    api_client.force_authenticate(user=supervisor_user)
    return api_client


@pytest.fixture
def admin_client(api_client, admin_user):
    """Autentizovaný client jako admin."""
    api_client.force_authenticate(user=admin_user)
    return api_client


@pytest.fixture
def other_organization(db):
    """Jiná organizace pro testy tenant isolation."""
    user = UserFactory(role='supervisor')
    org = OrganizationFactory(owner=user)
    user.organization = org
    user.save()
    return org
```

---

## Factories

```python
# tests/factories.py

import factory
from factory.django import DjangoModelFactory
from django.utils import timezone
from apps.users.models import User
from apps.organizations.models import Organization
from apps.companies.models import Company, CompanyDNA
from apps.personas.models import Persona


class UserFactory(DjangoModelFactory):
    class Meta:
        model = User
    
    email = factory.Sequence(lambda n: f'user{n}@example.com')
    first_name = factory.Faker('first_name')
    last_name = factory.Faker('last_name')
    role = 'supervisor'
    is_active = True
    
    @factory.post_generation
    def password(self, create, extracted, **kwargs):
        self.set_password(extracted or 'testpass123')
        if create:
            self.save()


class OrganizationFactory(DjangoModelFactory):
    class Meta:
        model = Organization
    
    name = factory.Faker('company')
    slug = factory.Sequence(lambda n: f'org-{n}')
    owner = factory.SubFactory(UserFactory, role='supervisor')
    subscription_status = 'active'
    subscription_plan = 'basic'
    max_companies = 3
    trial_ends_at = factory.LazyFunction(
        lambda: timezone.now() + timezone.timedelta(days=14)
    )


class CompanyFactory(DjangoModelFactory):
    class Meta:
        model = Company
    
    organization = factory.SubFactory(OrganizationFactory)
    name = factory.Faker('company')
    slug = factory.Sequence(lambda n: f'company-{n}')
    status = 'active'
    website = factory.Faker('url')
    industry = factory.Faker('bs')
    
    @factory.post_generation
    def with_dna(self, create, extracted, **kwargs):
        if create and extracted:
            CompanyDNAFactory(company=self)


class CompanyDNAFactory(DjangoModelFactory):
    class Meta:
        model = CompanyDNA
    
    company = factory.SubFactory(CompanyFactory)
    mission = factory.Faker('paragraph')
    values = factory.LazyFunction(lambda: ['innovation', 'quality', 'trust'])
    target_audience = factory.Faker('paragraph')
    tone_of_voice = factory.Faker('word')


class PersonaFactory(DjangoModelFactory):
    class Meta:
        model = Persona
    
    company = factory.SubFactory(CompanyFactory)
    name = factory.Faker('name')
    role = factory.Faker('job')
    archetype = 'sage'
    mbti = 'INTJ'
    status = 'active'
    short_description = factory.Faker('sentence')
    full_description = factory.Faker('paragraph')
```

---

## Unit Tests - Services

```python
# tests/unit/test_services/test_company_services.py

import pytest
from apps.companies.services import company_create, company_update, company_delete
from apps.core.exceptions import TierLimitExceeded
from tests.factories import OrganizationFactory, CompanyFactory


@pytest.mark.django_db
class TestCompanyCreate:
    """Testy pro company_create service."""
    
    def test_success(self, supervisor_user):
        """Vytvoření company v rámci limitu."""
        company = company_create(
            organization=supervisor_user.organization,
            name='Test Company',
            website='https://test.com',
        )
        
        assert company.name == 'Test Company'
        assert company.organization == supervisor_user.organization
        assert company.status == 'onboarding'
        assert company.slug == 'test-company'
    
    def test_creates_empty_dna(self, supervisor_user):
        """Automaticky vytvoří prázdné DNA."""
        company = company_create(
            organization=supervisor_user.organization,
            name='Test Company',
        )
        
        assert hasattr(company, 'dna')
        assert company.dna is not None
    
    def test_exceeds_limit(self, supervisor_user):
        """Odmítne vytvoření nad limit."""
        supervisor_user.organization.max_companies = 1
        supervisor_user.organization.save()
        
        # První OK
        CompanyFactory(organization=supervisor_user.organization)
        
        # Druhá - limit exceeded
        with pytest.raises(TierLimitExceeded) as exc_info:
            company_create(
                organization=supervisor_user.organization,
                name='Second Company',
            )
        
        assert 'limit' in str(exc_info.value).lower()
    
    def test_generates_unique_slug(self, supervisor_user):
        """Generuje unikátní slug při duplicitě."""
        company1 = company_create(
            organization=supervisor_user.organization,
            name='Test Company',
        )
        company2 = company_create(
            organization=supervisor_user.organization,
            name='Test Company',
        )
        
        assert company1.slug != company2.slug


@pytest.mark.django_db
class TestCompanyUpdate:
    """Testy pro company_update service."""
    
    def test_update_name(self):
        """Aktualizace názvu."""
        company = CompanyFactory(name='Old Name')
        
        updated = company_update(
            company=company,
            name='New Name',
        )
        
        assert updated.name == 'New Name'
        assert updated.slug == 'new-name'
    
    def test_partial_update(self):
        """Partial update - jen některá pole."""
        company = CompanyFactory(
            name='Original',
            website='https://original.com',
        )
        
        updated = company_update(
            company=company,
            website='https://new.com',
        )
        
        assert updated.name == 'Original'  # Nezměněno
        assert updated.website == 'https://new.com'
```

---

## Integration Tests - API

```python
# tests/integration/test_company_api.py

import pytest
from rest_framework import status
from tests.factories import OrganizationFactory, CompanyFactory


@pytest.mark.django_db
class TestCompanyListAPI:
    """GET /api/v1/companies/"""
    
    def test_list_own_companies(self, authenticated_client, supervisor_user):
        """Supervisor vidí své companies."""
        company = CompanyFactory(organization=supervisor_user.organization)
        
        response = authenticated_client.get('/api/v1/companies/')
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['data']) == 1
        assert response.data['data'][0]['id'] == str(company.id)
    
    def test_tenant_isolation(self, authenticated_client, other_organization):
        """Supervisor NEVIDÍ cizí companies."""
        # Company v jiné organizaci
        other_company = CompanyFactory(organization=other_organization)
        
        response = authenticated_client.get('/api/v1/companies/')
        
        assert response.status_code == status.HTTP_200_OK
        ids = [c['id'] for c in response.data['data']]
        assert str(other_company.id) not in ids
    
    def test_unauthorized(self, api_client):
        """Nepřihlášený uživatel je odmítnut."""
        response = api_client.get('/api/v1/companies/')
        
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestCompanyCreateAPI:
    """POST /api/v1/companies/"""
    
    def test_create_success(self, authenticated_client, supervisor_user):
        """Vytvoření company."""
        response = authenticated_client.post('/api/v1/companies/', {
            'name': 'New Company',
            'website': 'https://new.com',
        })
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['data']['name'] == 'New Company'
        assert response.data['status'] == 'success'
    
    def test_validation_error(self, authenticated_client):
        """Validační chyba - chybí name."""
        response = authenticated_client.post('/api/v1/companies/', {
            'website': 'https://new.com',
        })
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'name' in response.data.get('errors', {})
    
    def test_limit_exceeded(self, authenticated_client, supervisor_user):
        """Limit companies překročen."""
        supervisor_user.organization.max_companies = 1
        supervisor_user.organization.save()
        CompanyFactory(organization=supervisor_user.organization)
        
        response = authenticated_client.post('/api/v1/companies/', {
            'name': 'Over Limit',
        })
        
        assert response.status_code == status.HTTP_403_FORBIDDEN
        assert response.data['code'] == 'TIER_LIMIT_EXCEEDED'
```

---

## Pytest Config

```ini
# pytest.ini

[pytest]
DJANGO_SETTINGS_MODULE = config.settings.test
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts = -v --tb=short --strict-markers -x
markers =
    slow: marks tests as slow
    integration: marks integration tests
    e2e: marks end-to-end tests
```

---

## Coverage

```bash
# Spuštění s coverage
pytest --cov=apps --cov-report=html --cov-report=term-missing

# Minimum coverage
pytest --cov=apps --cov-fail-under=70
```
