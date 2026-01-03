# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

PostHub is a SaaS content management platform with AI-powered content generation. It uses Django/DRF backend with Celery for async processing and Angular 19 frontend with NgRx Signal Store for state management.

## Development Commands

### Backend (Django)

```bash
# From backend/ directory
pip install -r requirements/development.txt

# Run development server
python manage.py runserver

# Run all tests
pytest

# Run single test file
pytest tests/unit/test_users.py

# Run single test
pytest tests/unit/test_users.py::TestUserService::test_user_create -v

# Run with coverage
pytest --cov=apps --cov-report=term-missing

# Linting
black apps/ config/ tests/
isort apps/ config/ tests/
flake8 apps/ config/ tests/

# Migrations
python manage.py makemigrations
python manage.py migrate
```

### Frontend (Angular)

```bash
# From frontend/ directory
npm install

# Development server
npm start  # or ng serve

# Run tests
npm test

# Run single test file
npm test -- --testPathPattern=auth.store

# Test with coverage
npm run test:coverage

# Linting
npm run lint

# Build
npm run build
```

### Docker Compose (Full Stack)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f api
docker-compose logs -f celery-worker

# Run backend tests in container
docker-compose exec api pytest
```

## Architecture

### Backend Structure

```
backend/
├── apps/                    # Django apps
│   ├── core/               # Shared utilities, base models
│   ├── users/              # User management, JWT auth
│   ├── organizations/      # Multi-tenancy (org-based)
│   ├── companies/          # Company entities
│   ├── personas/           # AI persona generation
│   ├── content/            # Content management
│   ├── ai_gateway/         # AI provider abstraction
│   └── billing/            # Stripe via dj-stripe
├── config/
│   ├── settings/           # Environment-specific settings
│   │   ├── base.py        # Shared settings
│   │   ├── development.py
│   │   ├── production.py
│   │   └── test.py
│   ├── celery.py          # Celery configuration
│   └── urls.py            # URL routing
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

**Service Layer Pattern**: Each Django app follows ViewSet → Service → Model/Selector pattern:
- `apis.py`: Thin ViewSets (routing, validation only)
- `services.py`: Business logic, side effects, writes (use keyword-only args with `*`)
- `selectors.py`: Complex read queries (no side effects, always filter by tenant)
- `serializers.py`: DRF serializers with camelCase output

### Frontend Structure

```
frontend/src/app/
├── core/
│   ├── guards/             # Route guards
│   ├── interceptors/       # HTTP interceptors
│   ├── models/             # TypeScript interfaces
│   ├── services/           # API services
│   └── stores/             # NgRx Signal Stores
├── features/               # Feature modules
│   ├── auth/
│   ├── dashboard/
│   ├── companies/
│   ├── personas/
│   ├── content/
│   └── settings/
├── layouts/                # Layout components
└── shared/                 # Shared components
```

**State Management**: Uses NgRx Signal Store (Angular 17+ signals-based). Stores are in `core/stores/` with `signalStore()`, `withState()`, `withComputed()`, `withMethods()`. Never use BehaviorSubject or classic RxJS patterns for state.

**Angular Component Rules**:
- Always use standalone components with OnPush change detection
- Use `input()` and `output()` signal functions instead of `@Input`/`@Output` decorators
- Use `inject()` instead of constructor injection

### Celery Queues

| Queue | Purpose | Timeout |
|-------|---------|---------|
| `quick` | Emails, webhooks, notifications | 30s |
| `default` | General processing | 120s |
| `ai_jobs` | AI generation | 300s |
| `ai_priority` | Priority AI (paid tiers) | 300s |
| `scheduled` | Periodic tasks | 120s |

**Critical Rule**: Never call AI services synchronously in HTTP requests. Always use Celery tasks with AIJob tracking.

### AI Gateway Pattern

AI operations use job tracking for async processing:
1. Create `AIJob` record with `pending` status
2. Dispatch Celery task (returns job ID immediately)
3. Task updates job status: `processing` → `completed`/`failed`
4. Frontend polls `/api/v1/jobs/{id}/` for status

Tasks should use `autoretry_for=(AIServiceError,)` with exponential backoff. Never retry on unexpected exceptions.

### API Endpoints

Base URL: `/api/v1/`
- `/auth/` - Authentication (JWT)
- `/organizations/` - Organization management
- `/companies/` - Company CRUD
- `/personas/` - Persona generation
- `/content/` - Content management
- `/ai/` - AI gateway
- `/billing/` - Stripe billing

API docs available at `/api/docs/` (Swagger) and `/api/redoc/`.

## Key Patterns

### User Hierarchy & Billing Model

```
ADMIN (Platform Owner)
  └── MANAGER (Team Lead)
        └── MARKETER (Content Manager)
              └── SUPERVISOR (Client - PAYS!) 💳
                    └── ORGANIZATION (Account + Billing)
                          └── COMPANY (Content Container)
```

**Critical Rules**:
- **Supervisor** is the only paying user (self-registers, owns Organization)
- **Organization** holds billing (Stripe subscription), not Company
- **Company** holds content (personas, topics, blog posts) - belongs to Organization
- Admin/Manager/Marketer are employees with no Organization

### Multi-tenancy (Two Levels)

1. **Organization** = billing tenant (subscription, limits)
2. **Company** = content tenant (personas, content)

All tenant-aware queries must filter by organization:
```python
# Correct
Company.objects.filter(organization=request.user.organization)

# Wrong - security vulnerability
Company.objects.all()
```

### API Response Format

```json
{
  "status": "success",
  "data": { ... },
  "meta": { "page": 1, "pageSize": 20, "total": 150 }
}
```

### Angular Components

Use standalone components with OnPush change detection and `inject()`:
```typescript
@Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatureComponent {
  private store = inject(ContentStore);
}
```

## Testing

### Backend Test Types

- `tests/unit/` - Unit tests for services, selectors
- `tests/integration/` - API endpoint tests
- `tests/e2e/` - End-to-end tests
- `tests/factories.py` - Factory Boy factories (UserFactory, OrganizationFactory, CompanyFactory, PersonaFactory)

Test markers: `@pytest.mark.slow`, `@pytest.mark.integration`, `@pytest.mark.e2e`

Common fixtures in `conftest.py`:
- `supervisor_user` - Supervisor with organization and assigned marketer
- `supervisor_with_company` - Supervisor with one company
- `authenticated_client` - API client authenticated as supervisor
- `other_organization` - For testing tenant isolation

### Frontend Tests

- Jest + Testing Library for unit tests
- Cypress for E2E tests (`npm run e2e`)

## Environment

Copy `.env.example` to `.env` for local development. Key services:
- PostgreSQL 16 with pgvector
- Redis 7 (cache + Celery broker)
- Stripe for payments
- Gemini/Perplexity for AI

## CI/CD

GitHub Actions workflow runs on push to main/develop:
1. Backend lint (black, isort, flake8, mypy)
2. Backend tests with PostgreSQL + Redis
3. Frontend lint (ESLint)
4. Frontend tests (Jest)
5. Frontend build
6. E2E tests (main branch only)
