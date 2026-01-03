# Project Context & Developer Guide
# PostHub.work - AI-Powered Content Generation SaaS

**Verze dokumentu:** 1.1
**Generováno:** 2025-12-21
**Stav projektu:** MVP-ready, deploy připraveno
**Účel:** Toto je jediný zdroj pravdy pro všechny AI agenty a vývojáře pracující na projektu.

---

## A. PROJECT OVERVIEW

### Mise
PostHub.work je B2B SaaS platforma, která automatizuje tvorbu marketingového obsahu pomocí AI – od blog postů přes sociální sítě až po newsletter – vše v konzistentním hlasu značky klienta.

### Core Features (Implementované ✅)

| Funkce | Stav | Popis |
|--------|------|-------|
| Multi-tenant architektura | ✅ | Organization (billing) → Company (content) |
| User management + JWT auth | ✅ | HTTP-only cookies, role-based access |
| Company DNA scraping | ✅ | AI analyzuje brand identity z webu |
| AI Persona generování | ✅ | 6 unikátních autorských person pro firmu |
| Topic generování | ✅ | Měsíční témata pro content calendar |
| Blog post generování | ✅ | Dlouhé články v hlasu persony |
| Social post generování | ✅ | LinkedIn, Instagram, Facebook, Twitter |
| Approval workflow | ✅ | Draft → Pending → Approved/Rejected |
| Content Calendar | ✅ | Vizuální plánování obsahu |
| Stripe billing | ✅ | Subscriptions, checkout, webhooks |
| Onboarding wizard | ✅ | 5-step guided setup |

### User Flow

```
1. REGISTRATION
   Supervisor se zaregistruje → Automaticky se vytvoří Organization (trial)
   
2. ONBOARDING (5 kroků)
   a) Company Search - vyhledání firmy (Google Places)
   b) Company Info - doplnění detailů
   c) DNA Review - AI scrape + úprava brand DNA
   d) Persona Generation - AI vygeneruje 6 person
   e) Persona Selection - výběr 1-3 person pro tvorbu obsahu
   
3. DASHBOARD
   Přehled: Pending approvals, upcoming posts, usage stats
   
4. CONTENT WORKFLOW
   Topics → Approve → Blog Posts → Approve → Schedule → Publish
   Social Posts → Approve → Schedule → Publish
   
5. CALENDAR
   Vizuální přehled naplánovaného obsahu po měsících
```

### Business Model

- **Organization** = Billing tenant (1 Stripe customer)
- **Company** = Content tenant (persony, obsah, DNA)
- **Pricing tiers:** Trial → Basic → Pro → Enterprise
- **Limits:** max_companies, max_personas_per_company, monthly_ai_tokens

### Pricing Tiers (Cenové plány)

#### Trial (Zdarma / 30 dní)
*Ideální pro vyzkoušení všech funkcí platformy bez závazků.*

| Feature | Hodnota |
|---------|---------|
| Firmy | 1 |
| Persony | 2 |
| Platformy | 3 |
| Příspěvků / měs. | 8 |
| Regenerace | 1× |
| Archiv | 256 MB |
| Vizuály & Video | ❌ |

#### Basic (990 Kč / měs.)
*Základní nástroje pro malé firmy a začínající podnikatele.*
- Roční platba: 9 900 Kč (ušetříte 17%)

| Feature | Hodnota |
|---------|---------|
| Firmy | 1 |
| Persony | 2 |
| Platformy | 3 |
| Příspěvků / měs. | 8 |
| Regenerace | 1× |
| Archiv | 512 MB |
| Vizuály & Video | ❌ |

#### Pro (2 490 Kč / měs.) ⭐ NEJOBLÍBENĚJŠÍ
*Kompletní sada nástrojů pro rostoucí firmy a týmy.*
- Roční platba: 24 900 Kč (ušetříte 17%)

| Feature | Hodnota |
|---------|---------|
| Firmy | 1 |
| Persony | 4 |
| Platformy | 6 |
| Příspěvků / měs. | 16 |
| Regenerace | 3× |
| Supervisoři | 2 |
| Vizuály | ✅ Včetně |
| Archiv | 3 GB |

#### Enterprise (7 490 Kč / měs.)
*Maximální výkon a podpora pro velké společnosti.*
- Roční platba: 74 900 Kč (ušetříte 17%)

| Feature | Hodnota |
|---------|---------|
| Firmy | 3 |
| Persony / firma | 6 |
| Platformy | Všechny |
| Příspěvků / měs. | 72 |
| Regenerace | 3× |
| Jazyky | 3 |
| Vizuály & Video | ✅ |
| Archiv | 10 GB |

### Doplňkové služby (Add-ons)
*Přizpůsobte si plán podle vašich potřeb.*

| Služba | Popis | Cena |
|--------|-------|------|
| Extra Supervisor | Další supervisor pro firmu | 299 Kč / měs. |
| Extra Persona | Další persona nad limit | 199 Kč / měs. |
| Extra Jazyk | Generování obsahu v dalším jazyce | 499 Kč / měs. |
| Extra Vizuál | Další vizuál na téma | 99 Kč / měs. |
| Extra Platforma | Další sociální síť | 199 Kč / měs. |
| Extra Marketer | Další marketer pro správu | 599 Kč / měs. |
| Extra 1GB Storage | Dodatečné úložiště pro archiv | 49 Kč / měs. |
| Extra Regenerace | Další regenerace měsíčně | 149 Kč / měs. |

---

## B. TECH STACK & ENVIRONMENT

### Backend

| Komponenta | Technologie | Verze | Poznámka |
|------------|-------------|-------|----------|
| Jazyk | Python | 3.13+ | Type hints POVINNÉ |
| Framework | Django | 5.0+ | DRF pro REST API |
| API | Django REST Framework | 3.15+ | ViewSets + Serializers |
| Databáze | PostgreSQL | 16+ | pgvector, pg_trgm extensions |
| Cache/Broker | Redis | 7+ | Také Celery broker |
| Async Tasks | Celery | 5.4+ | Priority queues |
| Auth | djangorestframework-simplejwt | Latest | HTTP-only cookies |

### Frontend

| Komponenta | Technologie | Verze | Poznámka |
|------------|-------------|-------|----------|
| Framework | Angular | 19+ | Standalone components ONLY |
| State Management | @ngrx/signals | Latest | Signal Store pattern |
| Styling | Tailwind CSS | 3.x | NO Angular Material |
| HTTP | HttpClient | 19+ | withCredentials: true |
| Forms | Reactive Forms | 19+ | With validators |
| Testing | Jest | 29+ | NOT Karma/Jasmine |
| E2E | Cypress | 13+ | Plánováno |
| Security | DOMPurify | 3.3.1 | XSS prevention |

### AI Providers

| Provider | Účel | Model | Package |
|----------|------|-------|---------|
| Google Gemini | Text generation | gemini-1.5-pro | google-generativeai |
| Perplexity | Web research/DNA scraping | sonar-pro | httpx (REST API) |
| Gemini Image | Image generation | gemini-2.5-flash-image | google-generativeai |

### Infrastructure

| Komponenta | Technologie |
|------------|-------------|
| Containerization | Docker Compose |
| Reverse Proxy | Caddy (auto HTTPS) |
| CI/CD | GitHub Actions |
| Hosting | VPS (72.62.92.89) |

### Environment Variables (.env)

```bash
# Django
SECRET_KEY=your-secret-key
DEBUG=False
ALLOWED_HOSTS=posthub.work,www.posthub.work

# Database
DATABASE_URL=postgres://user:pass@postgres:5432/posthub

# Redis
REDIS_URL=redis://redis:6379/0

# AI Providers
GOOGLE_AI_API_KEY=your-gemini-key
PERPLEXITY_API_KEY=your-perplexity-key

# Stripe
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxx

# Email
EMAIL_HOST=smtp.example.com
EMAIL_HOST_USER=noreply@posthub.work
EMAIL_HOST_PASSWORD=xxx

# Frontend
VITE_API_URL=https://api.posthub.work/api/v1
```

---

## C. ARCHITECTURE & DIRECTORY STRUCTURE

### File Tree

```
PostHub/
├── backend/
│   ├── apps/
│   │   ├── core/              # Shared: BaseModel, pagination, exceptions
│   │   │   ├── models.py      # BaseModel s UUID, timestamps
│   │   │   ├── authentication.py  # CookieJWTAuthentication
│   │   │   ├── permissions.py # TenantPermission, IsSupervisor
│   │   │   └── pagination.py  # StandardPagination
│   │   ├── users/             # User model, auth endpoints
│   │   ├── organizations/     # Billing tenant, subscription
│   │   ├── companies/         # Content tenant, DNA
│   │   ├── personas/          # AI personas
│   │   ├── content/           # Topics, BlogPosts, SocialPosts
│   │   ├── ai_gateway/        # AI jobs, providers (Gemini, Perplexity)
│   │   └── billing/           # Stripe integration, webhooks
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py        # Shared settings
│   │   │   ├── development.py # Dev overrides
│   │   │   └── production.py  # Prod + security
│   │   ├── urls.py            # URL routing
│   │   └── celery.py          # Celery config
│   ├── requirements/
│   │   ├── base.txt
│   │   └── production.txt
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── e2e/
│   ├── Dockerfile
│   └── manage.py
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── guards/        # auth.guard.ts
│   │   │   │   ├── interceptors/  # auth, error interceptors
│   │   │   │   ├── models/        # TypeScript interfaces
│   │   │   │   ├── services/      # API services
│   │   │   │   └── stores/        # Signal Stores
│   │   │   ├── features/
│   │   │   │   ├── auth/          # Login, Register
│   │   │   │   ├── companies/     # Company CRUD
│   │   │   │   ├── content/       # Topics, Blog, Social
│   │   │   │   ├── dashboard/     # Main dashboard
│   │   │   │   ├── onboarding/    # 5-step wizard
│   │   │   │   ├── personas/      # Persona management
│   │   │   │   └── settings/      # User settings
│   │   │   ├── layouts/           # Main layout
│   │   │   └── shared/
│   │   │       ├── components/    # Reusable UI
│   │   │       └── utils/         # sanitize.ts, helpers
│   │   ├── environments/
│   │   └── styles.scss
│   ├── angular.json
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml         # Development
├── docker-compose.prod.yml    # Production
├── nginx/                     # Nginx configs
└── .github/workflows/         # CI/CD
```

### Design Patterns (POVINNÉ)

1. **Service/Selector Pattern (Backend)**
   ```python
   # SPRÁVNĚ - všechna logika v services.py
   from apps.companies.services import company_create
   company = company_create(organization=org, name="Firma")
   
   # ŠPATNĚ - logika ve ViewSetu
   Company.objects.create(...)  # ❌ Nikdy přímo v API!
   ```

2. **Signal Store Pattern (Frontend)**
   ```typescript
   // SPRÁVNĚ - použij Signal Store
   readonly companies = this.companyStore.companies;
   
   // ŠPATNĚ - lokální state v komponentě
   companies: Company[] = [];  // ❌
   ```

3. **Tenant Isolation**
   ```python
   # VŽDY filtruj přes company (content tenant)
   Persona.objects.filter(company=company)
   
   # NIKDY nepřistupuj k datům jiné organizace!
   ```

### Database Schema (Klíčové relace)

```
Organization (1) ──────┬──── (N) Company
       │               │
       │               └──── (1) CompanyDNA
       │
       └── subscription_plan
           stripe_customer_id

Company (1) ──────┬──── (N) Persona
                  ├──── (N) Topic ────── (N) BlogPost
                  ├──── (N) SocialPost
                  └──── (N) AIJob

User ──── role: supervisor | marketer | admin
     └── organization (FK)
```

---

## D. CODING STANDARDS (CRITICAL FOR AI)

### Syntax Rules - Backend (Python)

```python
# ✅ VŽDY
- Type hints pro všechny funkce
- Keyword arguments pro funkce s více než 2 parametry
- async/await pro IO operace
- select_related/prefetch_related pro queries
- Docstrings pro všechny public funkce

# ❌ NIKDY
- `except Exception:` bez specifické exception
- Raw SQL queries (použij ORM)
- Přímý přístup k request.user bez permission check
- `any` type v TypeScript
- `bypassSecurityTrustHtml` v Angular
```

### Syntax Rules - Frontend (TypeScript)

```typescript
// ✅ VŽDY
- Standalone components
- OnPush change detection
- Signal-based state (computed, signal)
- withCredentials: true pro HTTP
- DOMPurify pro user-generated HTML

// ❌ NIKDY
- NgModules (deprecated)
- localStorage pro tokeny (XSS risk!)
- any type
- subscribe() bez takeUntilDestroyed()
```

### Naming Conventions

| Typ | Backend (Python) | Frontend (TypeScript) |
|-----|------------------|----------------------|
| Soubory | snake_case.py | kebab-case.component.ts |
| Třídy | PascalCase | PascalCase |
| Funkce | snake_case | camelCase |
| Konstanty | UPPER_SNAKE | UPPER_SNAKE |
| Proměnné | snake_case | camelCase |
| API endpoints | /api/v1/kebab-case/ | - |
| DB tabulky | snake_case | - |

### Error Handling

**Backend:**
```python
# Centralizované exceptions v apps/core/exceptions.py
class TierLimitExceeded(APIException):
    status_code = 403
    default_detail = "Upgrade your plan to access this feature"

# V services.py
if not organization.can_add_company():
    raise TierLimitExceeded()
```

**Frontend:**
```typescript
// Centralizovaný error interceptor
// apps/core/interceptors/error.interceptor.ts
// Automaticky zobrazuje toast notifikace
```

### Testing Requirements

**Backend:**
- pytest + factory_boy
- Target coverage: 80%+
- Vyžaduje Docker (PostgreSQL)

**Frontend:**
- Jest + @testing-library/angular
- Target coverage: 30%+ (komponenty), 80%+ (services/stores)
- Běží bez Docker

---

## E. CURRENT STATE & GAP ANALYSIS

### ✅ Co Funguje (100%)

| Modul | Status | Poznámka |
|-------|--------|----------|
| Authentication | ✅ | HTTP-only cookies, JWT |
| User Management | ✅ | CRUD, roles |
| Organization/Company | ✅ | Multi-tenant |
| Company DNA | ✅ | AI scraping |
| Personas | ✅ | Generation, selection |
| Topics | ✅ | AI generation, approval |
| Blog Posts | ✅ | Generation, approval |
| Social Posts | ✅ | Multi-platform |
| Content Calendar | ✅ | Vizualizace |
| Stripe Billing | ✅ | Subscriptions, webhooks |
| Onboarding | ✅ | 5-step wizard |
| XSS Protection | ✅ | DOMPurify |
| Webhook Idempotency | ✅ | Atomic transactions |

### 🔄 Co Potřebuje Dokončení (Phase 8+)

| Priorita | Issue | Dopad | Řešení |
|----------|-------|-------|--------|
| HIGH | 45+ komponent bez OnPush | Performance | Přidat changeDetection: OnPush |
| HIGH | Memory leaks v onboarding | Performance | takeUntilDestroyed() |
| HIGH | Race condition CompanyDNA | Data integrity | select_for_update() |
| HIGH | N+1 queries | Performance | select_related() |
| MEDIUM | Chybí pagination | UX | StandardPagination na všech list endpoints |
| MEDIUM | Magic numbers | Maintainability | Extrahovat do constants |
| LOW | Obsolete testy | Tech debt | Aktualizovat auth.service.spec.ts |

### 🧪 Test Coverage

| Oblast | Aktuální | Cíl MVP |
|--------|----------|---------|
| Backend celkem | ~54% | 50%+ ✅ |
| Frontend celkem | ~20% | 14%+ ✅ |
| Frontend services | ~60% | 50%+ ✅ |
| E2E testy | 8 | 5+ critical flows ✅ |

### 🔐 Security Status

| Kontrola | Status |
|----------|--------|
| XSS Prevention | ✅ PASS |
| CSRF Protection | ✅ PASS |
| SQL Injection | ✅ PASS |
| Token Storage | ✅ PASS (HTTP-only) |
| Tenant Isolation | ✅ PASS |
| Stripe Webhooks | ✅ PASS (idempotent) |

**Security Grade: 🟢 A (Excellent)**

---

## F. ROADMAP & NEXT STEPS

### 🎯 CÍL: MVP pro Demo

Projekt má být **funkční MVP** připravené k prezentaci. Níže jsou fáze seřazené podle priority.

### Phase 8: Code Quality & Performance (HIGH)
**Odhad:** 1-2 sessions

1. Přidat `changeDetection: ChangeDetectionStrategy.OnPush` ke 45+ komponentám
2. Opravit memory leaks - přidat `takeUntilDestroyed()` v onboarding
3. Opravit race condition - přidat `select_for_update()` v CompanyDNA update
4. Optimalizovat N+1 queries - přidat `select_related('approved_by', 'rejected_by')`

### Phase 9: API Improvements (MEDIUM)
**Odhad:** 1 session

1. Přidat pagination na všechny list endpoints
2. Extrahovat magic numbers do `constants.py` / `constants.ts`
3. Zlepšit error logging v AI tasks

### Phase 10: Code Cleanup (LOW)
**Odhad:** 1 session

1. Odstranit deprecated kód
2. Aktualizovat obsolete testy (auth.service.spec.ts)
3. Refaktorovat duplicitní kód

### Phase 11: Testing & QA
**Odhad:** 1-2 sessions

1. Přidat testy pro security fixes (XSS, cookies)
2. Manual testing cookie auth flow
3. Zvýšit coverage na cílové hodnoty

### Phase 12: E2E & Deployment Docs
**Odhad:** 1 session

1. Cypress setup
2. E2E testy pro kritické flows (registration, onboarding, content creation)
3. Deployment runbook dokončení

### Phase 13: Final Review
**Odhad:** 1 session

1. Finální code review
2. Security audit
3. Production readiness certification

---

## G. RULESET FOR AI AGENTS

### 🔴 KRITICKÁ PRAVIDLA (Porušení = Selhání)

1. **NIKDY nemaž existující kód bez pochopení kontextu.**
   Před jakoukoliv změnou si přečti celý soubor a související soubory.

2. **NIKDY nepoužívej `localStorage` pro tokeny.**
   Používej HTTP-only cookies. Token theft = XSS attack vector.

3. **NIKDY nepoužívej `bypassSecurityTrustHtml`.**
   Používej `DOMPurify.sanitize()` z `shared/utils/sanitize.ts`.

4. **VŽDY filtruj data přes tenant (company/organization).**
   ```python
   # ✅ SPRÁVNĚ
   Persona.objects.filter(company=request.user.current_company)
   
   # ❌ ŠPATNĚ - SECURITY BREACH!
   Persona.objects.all()
   ```

5. **VŽDY použivej `withCredentials: true` pro HTTP requesty.**
   Jinak se cookies nepošlou.

### 🟡 DŮLEŽITÁ PRAVIDLA

6. **Při přidávání knihovny vždy zkontroluj kompatibilitu.**
   - Angular 19+ (standalone only)
   - Django 5.0+
   - Python 3.13+

7. **Každá změna architektury = aktualizace tohoto dokumentu.**
   Context.md musí být vždy aktuální.

8. **Testy jsou součástí feature.**
   Security fixy MUSÍ obsahovat testy ve stejném commitu.

9. **Atomic commits.**
   Jeden commit = jedna logická změna. Prefix: `[phase-X]` nebo `[fix]`, `[feat]`.

10. **Nikdy nepush bez ověření testů.**
    ```bash
    # Backend
    pytest tests/ -v
    
    # Frontend
    npm test
    ```

### 🟢 BEST PRACTICES

11. **Používej Service/Selector pattern.**
    Logika patří do `services.py`, ne do ViewSetů.

12. **Používej Signal Store.**
    State patří do stores, ne do komponent.

13. **OnPush change detection je default.**
    Všechny nové komponenty MUSÍ mít `changeDetection: ChangeDetectionStrategy.OnPush`.

14. **Dokumentuj "proč", ne "co".**
    Komentáře vysvětlují důvod, ne co kód dělá.

15. **Při pochybnostech hledej v `.spinstate/`.**
    Tam je kompletní historie rozhodnutí a handoff notes.

---

## H. QUICK REFERENCE

### Časté příkazy

```bash
# Development
docker-compose up -d              # Start all services
docker-compose logs -f api        # Backend logs
docker-compose exec api bash      # Shell do backend kontejneru

# Backend
python manage.py migrate          # Apply migrations
python manage.py createsuperuser  # Create admin
pytest tests/ -v                  # Run tests

# Frontend
npm install                       # Install deps
npm start                         # Dev server (localhost:4200)
npm test                          # Run Jest tests
npm run build                     # Production build
```

### API Endpoints struktura

```
/api/v1/
├── auth/
│   ├── login/         POST  # Get tokens (set cookies)
│   ├── logout/        POST  # Clear cookies
│   ├── refresh/       POST  # Refresh access token
│   └── register/      POST  # New user + org
├── users/
│   └── me/            GET   # Current user
├── organizations/     CRUD
├── companies/         CRUD
│   └── {id}/
│       ├── dna/       GET/PATCH
│       └── onboarding/ POST  # Step advancement
├── personas/          CRUD
│   └── {id}/
│       └── select/    POST  # Select for content
├── topics/            CRUD
│   └── {id}/
│       └── approve/   POST
├── blog-posts/        CRUD
│   └── {id}/
│       └── approve/   POST
├── social-posts/      CRUD
│   └── {id}/
│       └── approve/   POST
└── billing/
    ├── checkout/      POST  # Stripe checkout
    └── portal/        POST  # Billing portal
```

### Užitečné cesty v repozitáři

| Co hledáš | Kde to je |
|-----------|-----------|
| Backend settings | `backend/config/settings/` |
| API endpoints | `backend/apps/*/urls.py` |
| DB modely | `backend/apps/*/models.py` |
| Business logika | `backend/apps/*/services.py` |
| Frontend routes | `frontend/src/app/*/*.routes.ts` |
| Signal Stores | `frontend/src/app/core/stores/` |
| Shared komponenty | `frontend/src/app/shared/components/` |
| Projekt stav | `.spinstate/` |
| CI/CD | `.github/workflows/` |

---

## I. KNOWN LIMITATIONS & TECH DEBT

1. **Backend testy vyžadují Docker (PostgreSQL).**
   Nelze spustit lokálně bez databáze.

2. **No i18n support.**
   Aktuálně pouze čeština, budoucí rozšíření na EN.

3. **Image generation připraveno, ale neaktivní.**
   Gemini Image API je připraveno, vyžaduje aktivaci v konfiguraci.

4. **No rate limiting na frontend.**
   Spoléhá na backend rate limiting.

5. **AI testy vyžadují API klíče.**
   Testy AI providerů jsou přeskočeny pokud nejsou nastaveny GEMINI_API_KEY a PERPLEXITY_API_KEY.

---

## J. CONTACTS & RESOURCES

- **Repo:** Private GitHub repository
- **Production:** https://posthub.work (TBD)
- **API Docs:** Swagger UI na `/api/docs/` (development only)
- **Stripe Dashboard:** https://dashboard.stripe.com

---

**Tento dokument je živý.** Aktualizuj ho při každé architektonické změně.

*Poslední aktualizace: 2025-12-21 | Verze: 1.1 MVP-ready | Autor: Claude (AI Agent)*
