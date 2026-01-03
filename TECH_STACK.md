# PostHubMore Technology Stack

> **Last Updated:** January 2026
> **Project Type:** Monorepo (Angular + Django)
> **Architecture:** Microservices with Docker Compose

---

## Table of Contents

1. [Overview](#overview)
2. [Frontend Stack](#frontend-stack)
3. [Backend Stack](#backend-stack)
4. [Infrastructure Stack](#infrastructure-stack)
5. [External Services](#external-services)
6. [Development Tools](#development-tools)
7. [API Endpoints](#api-endpoints)
8. [Environment Configuration](#environment-configuration)

---

## Overview

PostHubMore is a full-stack application built with a modern tech stack:

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | Angular | 19.2.16 |
| Backend | Django | 5.0.x |
| Database | PostgreSQL | 16 |
| Cache/Broker | Redis | 7.x |
| Containerization | Docker Compose | - |
| Web Server | Nginx Alpine | - |

---

## Frontend Stack

### Core Framework

| Technology | Version | Purpose |
|------------|---------|---------|
| **Angular** | 19.2.16 | Single-page application framework |
| **TypeScript** | 5.6.x | Static typing for JavaScript |
| **RxJS** | 7.x | Reactive programming |
| **Zone.js** | 0.15.x | Angular change detection |

### State Management

| Technology | Version | Purpose |
|------------|---------|---------|
| **@ngrx/signals** | 19.0.0 | Signal-based state management |

### Styling

| Technology | Version | Purpose |
|------------|---------|---------|
| **Tailwind CSS** | 3.4.x | Utility-first CSS framework |
| Custom brand theme with orange accent colors |

### Build & Development

| Technology | Version | Purpose |
|------------|---------|---------|
| **@angular/cli** | 19.x | CLI tooling |
| **@angular-devkit/build-angular** | 19.x | Build system |
| **esbuild** | - | Fast bundling (via Angular CLI) |

### Testing

| Technology | Version | Purpose |
|------------|---------|---------|
| **Jest** | 29.7.x | Unit testing framework |
| **@testing-library/angular** | - | Component testing utilities |
| **@testing-library/jest-dom** | - | Custom DOM matchers |
| **Cypress** | 13.6.x | End-to-end testing |

### Code Quality

| Technology | Purpose |
|------------|---------|
| **@angular-eslint/** | Angular-specific linting rules |
| **TypeScript strict mode** | Type safety enforcement |

### Key Dependencies

| Package | Purpose |
|---------|---------|
| **@angular/forms** | Reactive/template forms |
| **@angular/router** | Client-side routing |
| **dompurify** | HTML sanitization |
| **@types/dompurify** | TypeScript definitions |

### Entry Points

- **Main:** `frontend/src/main.ts`
- **App Bootstrap:** `frontend/src/app/app.config.ts`
- **Routing:** `frontend/src/app/app.routes.ts`

### Commands

```bash
# Development server (port 4200)
cd frontend && npm run start

# Production build
cd frontend && npm run build

# Run unit tests
cd frontend && npm run test

# Run E2E tests
cd frontend && npm run e2e

# Lint code
cd frontend && npm run lint
```

---

## Backend Stack

### Core Framework

| Technology | Version | Purpose |
|------------|---------|---------|
| **Python** | 3.12 | Runtime |
| **Django** | 5.0.x | Web framework |
| **Django REST Framework** | 3.14.x - 3.16.x | API framework |
| **drf-spectacular** | 0.27.x | OpenAPI schema generation |

### Database

| Technology | Version | Purpose |
|------------|---------|---------|
| **PostgreSQL** | 16 | Primary database |
| **psycopg** | 3.1.x | PostgreSQL adapter |
| **pgvector** | 0.2.x - 0.4.x | Vector similarity search |

### Cache & Message Broker

| Technology | Version | Purpose |
|------------|---------|---------|
| **Redis** | 5.0.x (client), 7.x (server) | Caching, Celery broker |

### Background Jobs

| Technology | Version | Purpose |
|------------|---------|---------|
| **Celery** | 5.3.x - 5.5.x | Distributed task queue |
| **django-celery-beat** | 2.5.x - 2.7.x | Periodic task scheduling |

### Authentication

| Technology | Version | Purpose |
|------------|---------|---------|
| **djangorestframework-simplejwt** | 5.3.x | JWT authentication |

### Payments

| Technology | Version | Purpose |
|------------|---------|---------|
| **dj-stripe** | 2.10.x | Stripe integration |

### Django Apps

| App | Path | Purpose |
|-----|------|---------|
| **core** | `apps/core` | Base models (TimestampedModel, UUIDModel) |
| **users** | `apps/users` | Authentication and user management |
| **organizations** | `apps/organizations` | Organization/tenant management |
| **companies** | `apps/companies` | Company data and scraping |
| **personas** | `apps/personas` | User personas |
| **content** | `apps/content` | Content management |
| **ai_gateway** | `apps/ai_gateway` | AI service integration |
| **billing** | `apps/billing` | Stripe billing integration |

### Entry Points

- **URL Routing:** `backend/config/urls.py` (48 routes)
- **CLI:** `backend/manage.py`
- **Settings:** `backend/config/settings/base.py`
- **Celery:** `backend/config/celery.py`
- **WSGI:** `backend/config/wsgi.py`
- **ASGI:** `backend/config/asgi.py`

### Commands

```bash
# Development server (port 8000)
cd backend && python manage.py runserver

# Run migrations
cd backend && python manage.py migrate

# Create migrations
cd backend && python manage.py makemigrations

# Start Celery worker
cd backend && celery -A config worker -l info

# Start Celery beat (scheduler)
cd backend && celery -A config beat -l info

# Run tests
cd backend && pytest

# Create superuser
cd backend && python manage.py createsuperuser
```

---

## Infrastructure Stack

### Containerization

| Technology | Purpose |
|------------|---------|
| **Docker** | Container runtime |
| **Docker Compose** | Multi-container orchestration |

### Docker Services (7 total)

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| **postgres** | postgres:16 | 5432 | Primary database |
| **redis** | redis:7-alpine | 6379 | Cache & message broker |
| **api** | Custom Django image | 8000 | Backend API |
| **celery-worker** | Same as API | - | General task processing |
| **celery-worker-ai** | Same as API | - | AI task processing |
| **celery-beat** | Same as API | - | Periodic task scheduler |
| **frontend** | Custom Angular image | 80 | Nginx serving SPA |
| **nginx** | nginx:alpine | 80, 443 | Reverse proxy & SSL |
| **certbot** | certbot/certbot | - | SSL certificate management |

### Service Dependency Chain

```
postgres ─┬─→ api ─────→ celery-worker ──┬──→ frontend ──→ nginx ──→ certbot
redis ────┘   └──→ celery-worker-ai ─────┘
              └──→ celery-beat ──────────┘
```

### Web Server

| Technology | Purpose |
|------------|---------|
| **Nginx Alpine** | Reverse proxy, static file serving |
| **Certbot** | Let's Encrypt SSL certificates |
| **Gunicorn** | WSGI HTTP server (inferred) |

### CI/CD

| Technology | Files | Purpose |
|------------|-------|---------|
| **GitHub Actions** | `.github/workflows/deploy.yml` | Deployment automation |
| **GitHub Actions** | `.github/workflows/ci.yml` | Continuous integration |
| **GHCR** | `ghcr.io` | Container image registry |

---

## External Services

### AI Providers

| Service | Purpose |
|---------|---------|
| **Google Gemini** | AI text generation |
| **Perplexity** | AI research/search |
| **LiteLLM** | AI model gateway |
| **Veo** | Video generation (inferred) |
| **Nanobana** | AI service (inferred) |

### Payments

| Service | Integration | Purpose |
|---------|-------------|---------|
| **Stripe** | dj-stripe | Payment processing, subscriptions |

### Monitoring & Error Tracking

| Service | Purpose |
|---------|---------|
| **Sentry** | Error tracking and monitoring |

---

## Development Tools

### Code Quality

| Tool | Purpose |
|------|---------|
| **ESLint** | JavaScript/TypeScript linting |
| **@angular-eslint** | Angular-specific rules |
| **pytest** | Python testing |
| **mypy** | Python type checking (if configured) |

### Package Management

| Tool | File | Purpose |
|------|------|---------|
| **npm** | `package.json`, `package-lock.json` | Frontend dependencies |
| **pip** | `requirements/*.txt` | Backend dependencies |

### Requirements Structure

```
backend/requirements/
├── base.txt          # Core dependencies
├── development.txt   # Dev-only dependencies
└── production.txt    # Production-specific
```

---

## API Endpoints

### Total Routes: 48

| Endpoint Pattern | Methods | App |
|------------------|---------|-----|
| `/api/v1/auth/*` | GET, POST | users |
| `/api/v1/organizations/*` | GET, POST, PUT, DELETE | organizations |
| `/api/v1/companies/*` | GET, POST, PUT, DELETE | companies |
| `/api/v1/personas/*` | GET, POST, PUT, DELETE | personas |
| `/api/v1/content/*` | GET, POST, PUT, DELETE | content |
| `/api/v1/ai/*` | GET, POST | ai_gateway |
| `/api/v1/billing/*` | GET, POST | billing |
| `/healthz/` | GET | core |
| `/api/docs/` | GET | swagger (drf-spectacular) |
| `/admin/` | GET, POST | Django admin |

### Service URLs (Development)

| Service | URL |
|---------|-----|
| Frontend | http://localhost:4200 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/api/docs/ |
| Health Check | http://localhost:8000/healthz/ |
| Admin Panel | http://localhost:8000/admin/ |

---

## Environment Configuration

### Required Environment Variables

#### Django Core

| Variable | Description |
|----------|-------------|
| `DEBUG` | Debug mode (True/False) |
| `SECRET_KEY` | Django secret key |
| `ALLOWED_HOSTS` | Comma-separated allowed hosts |
| `DJANGO_SETTINGS_MODULE` | Settings module path |

#### Database (PostgreSQL)

| Variable | Description |
|----------|-------------|
| `POSTGRES_USER` | Database username |
| `POSTGRES_PASSWORD` | Database password |
| `POSTGRES_DB` | Database name |
| `POSTGRES_HOST` | Database host (localhost or postgres) |
| `POSTGRES_PORT` | Database port (5432) |

#### Cache (Redis)

| Variable | Description |
|----------|-------------|
| `REDIS_URL` | Redis connection string |

#### External Services

| Variable | Description |
|----------|-------------|
| `STRIPE_PUBLIC_KEY` | Stripe publishable key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `SENTRY_DSN` | Sentry error tracking DSN |
| `GEMINI_API_KEY` | Google Gemini API key |
| `PERPLEXITY_API_KEY` | Perplexity API key |

#### Application

| Variable | Description |
|----------|-------------|
| `VERSION` | Application version string |

### Configuration Files

| File | Purpose |
|------|---------|
| `.env` | Environment variables (not committed) |
| `.env.example` | Template with 40+ variables |
| `.env.production` | Production environment |
| `frontend/src/environments/` | Angular environment configs |

---

## Version Summary

| Component | Version |
|-----------|---------|
| Angular | 19.2.16 |
| TypeScript | 5.6.x |
| Django | 5.0.x |
| Python | 3.12 |
| PostgreSQL | 16 |
| Redis | 7.x |
| Node.js | 20+ (required) |
| @ngrx/signals | 19.0.0 |
| Tailwind CSS | 3.4.x |
| Celery | 5.3.x |
| Jest | 29.7.x |
| Cypress | 13.6.x |

---

*Generated by auto-claude investigation task*
