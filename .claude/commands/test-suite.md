# Test Suite Command

Vytvoří kompletní test suite pro app nebo feature.

## Použití
```
/project:test-suite <type> <name>
```

## Types
- `backend` - Django app testy
- `frontend` - Angular feature testy
- `e2e` - End-to-end testy

## Příklady
```bash
/project:test-suite backend companies
/project:test-suite frontend companies
/project:test-suite e2e onboarding
```

## Backend Test Suite

### conftest.py
```python
import pytest
from tests.factories import UserFactory, OrganizationFactory, CompanyFactory

@pytest.fixture
def supervisor_user(db):
    user = UserFactory(role='supervisor')
    org = OrganizationFactory(owner=user)
    user.organization = org
    user.save()
    return user

@pytest.fixture
def authenticated_client(api_client, supervisor_user):
    api_client.force_authenticate(user=supervisor_user)
    return api_client

@pytest.fixture
def company(db, supervisor_user):
    return CompanyFactory(organization=supervisor_user.organization)
```

### test_services.py
```python
import pytest
from apps.companies.services import company_create
from apps.core.exceptions import TierLimitExceeded

@pytest.mark.django_db
class TestCompanyCreate:
    def test_success(self, supervisor_user):
        company = company_create(
            organization=supervisor_user.organization,
            name='Test Company',
        )
        assert company.name == 'Test Company'
        assert company.organization == supervisor_user.organization
    
    def test_limit_exceeded(self, supervisor_user):
        supervisor_user.organization.max_companies = 1
        supervisor_user.organization.save()
        CompanyFactory(organization=supervisor_user.organization)
        
        with pytest.raises(TierLimitExceeded):
            company_create(
                organization=supervisor_user.organization,
                name='Second Company',
            )
```

### test_apis.py
```python
import pytest

@pytest.mark.django_db
class TestCompanyAPI:
    def test_list(self, authenticated_client, company):
        response = authenticated_client.get('/api/v1/companies/')
        assert response.status_code == 200
        assert len(response.data['data']) == 1
    
    def test_list_unauthorized(self, api_client):
        response = api_client.get('/api/v1/companies/')
        assert response.status_code == 401
    
    def test_tenant_isolation(self, authenticated_client, supervisor_user):
        # Vytvoř company pro jinou organizaci
        other_org = OrganizationFactory()
        other_company = CompanyFactory(organization=other_org)
        
        response = authenticated_client.get('/api/v1/companies/')
        
        # Nesmí vidět cizí company
        ids = [c['id'] for c in response.data['data']]
        assert str(other_company.id) not in ids
```

## Frontend Test Suite

### component.spec.ts
```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyListComponent } from './company-list.component';
import { CompanyStore } from '../../stores/company.store';
import { signal } from '@angular/core';

describe('CompanyListComponent', () => {
  let component: CompanyListComponent;
  let fixture: ComponentFixture<CompanyListComponent>;
  let mockStore: Partial<CompanyStore>;

  beforeEach(async () => {
    mockStore = {
      companies: signal([]),
      loading: signal(false),
      loadCompanies: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [CompanyListComponent],
      providers: [{ provide: CompanyStore, useValue: mockStore }],
    }).compileComponents();

    fixture = TestBed.createComponent(CompanyListComponent);
    component = fixture.componentInstance;
  });

  it('should load companies on init', () => {
    fixture.detectChanges();
    expect(mockStore.loadCompanies).toHaveBeenCalled();
  });
});
```

## E2E Test Suite (Cypress)

### onboarding.cy.ts
```typescript
describe('Onboarding Flow', () => {
  beforeEach(() => {
    cy.login('supervisor@test.com', 'password');
    cy.visit('/onboarding');
  });

  it('completes full onboarding', () => {
    // Step 1: Company search
    cy.get('[data-cy=company-search]').type('Test Company');
    cy.get('[data-cy=search-btn]').click();
    
    // Step 2: Select company
    cy.get('[data-cy=company-card]').first().click();
    cy.get('[data-cy=confirm-btn]').click();
    
    // ... continue flow
    
    // Final: Should redirect to dashboard
    cy.url().should('include', '/dashboard');
  });
});
```

## Pravidla

1. **VŽDY** testuj tenant isolation
2. **VŽDY** testuj unauthorized access
3. **VŽDY** používej factories pro test data
4. **VŽDY** mockuj external services
