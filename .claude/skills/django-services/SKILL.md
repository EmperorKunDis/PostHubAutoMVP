# SKILL: Django Services Pattern

## Overview

PostHub používá service layer pattern pro oddělení business logiky od views.

---

## Struktura

```
apps/{app}/
├── models.py      # Data models only
├── services.py    # Business logic (CREATE, UPDATE, DELETE)
├── selectors.py   # Read operations (GET, LIST)
└── apis.py        # Thin views (routing only)
```

---

## Services (services.py)

Business logika pro CREATE, UPDATE, DELETE operace.

### Pravidla

1. **Keyword-only arguments** (*)
2. **Type hints** pro všechny parametry
3. **Docstrings** s popisem
4. **Raise exceptions** při chybách
5. **Side effects** (notifikace, tasks) zde

### Vzor

```python
from django.db import transaction
from apps.core.exceptions import TierLimitExceeded

def company_create(
    *,
    organization: Organization,
    name: str,
    website: str = '',
    industry: str = '',
) -> Company:
    """
    Vytvoří novou Company.
    
    Args:
        organization: Organization vlastnící company
        name: Název firmy
        website: URL webu (optional)
        industry: Odvětví (optional)
    
    Returns:
        Vytvořená Company instance
    
    Raises:
        TierLimitExceeded: Pokud organization dosáhla limitu
    """
    # Validace business rules
    if not organization.can_add_company():
        raise TierLimitExceeded(
            f"Organization {organization.name} reached company limit"
        )
    
    # Vytvoř company
    with transaction.atomic():
        company = Company.objects.create(
            organization=organization,
            name=name,
            slug=slugify(name),
            website=website,
            industry=industry,
            status='onboarding',
        )
        
        # Vytvoř prázdné DNA
        CompanyDNA.objects.create(company=company)
    
    # Side effects (mimo transakci)
    notify_marketer_new_company.delay(str(company.id))
    
    return company


def company_update(
    *,
    company: Company,
    name: str | None = None,
    website: str | None = None,
) -> Company:
    """Aktualizuje Company."""
    if name is not None:
        company.name = name
        company.slug = slugify(name)
    
    if website is not None:
        company.website = website
    
    company.save()
    return company


def company_delete(*, company: Company) -> None:
    """Smaže Company a všechna související data."""
    company.delete()
```

---

## Selectors (selectors.py)

Read operace pro GET a LIST.

### Pravidla

1. **Vždy filtruj přes tenant**
2. **Používej select_related/prefetch_related**
3. **Vracej QuerySet nebo None**
4. **Žádné side effects**

### Vzor

```python
from django.db.models import QuerySet

def company_list(
    *,
    organization: Organization,
    status: str | None = None,
) -> QuerySet[Company]:
    """
    Vrátí companies pro organization.
    
    Args:
        organization: Filtr na organization
        status: Optional filtr na status
    
    Returns:
        QuerySet companies
    """
    qs = Company.objects.filter(
        organization=organization
    ).select_related(
        'organization'
    ).prefetch_related(
        'personas'
    )
    
    if status:
        qs = qs.filter(status=status)
    
    return qs.order_by('-created_at')


def company_get(
    *,
    organization: Organization,
    company_id: str,
) -> Company | None:
    """
    Vrátí company podle ID.
    
    Returns:
        Company nebo None pokud neexistuje
    """
    return Company.objects.filter(
        organization=organization,
        id=company_id,
    ).select_related('organization', 'dna').first()


def company_get_by_slug(
    *,
    organization: Organization,
    slug: str,
) -> Company | None:
    """Vrátí company podle slug."""
    return Company.objects.filter(
        organization=organization,
        slug=slug,
    ).first()
```

---

## APIs (apis.py)

Thin views - pouze routing, žádná business logika.

### Vzor

```python
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action

from .services import company_create, company_update, company_delete
from .selectors import company_list, company_get
from .serializers import CompanySerializer, CompanyCreateSerializer

class CompanyViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated, IsSupervisor]
    
    def list(self, request):
        """GET /api/v1/companies/"""
        companies = company_list(
            organization=request.user.organization
        )
        return Response({
            'status': 'success',
            'data': CompanySerializer(companies, many=True).data
        })
    
    def retrieve(self, request, pk=None):
        """GET /api/v1/companies/{id}/"""
        company = company_get(
            organization=request.user.organization,
            company_id=pk,
        )
        if not company:
            return Response(
                {'status': 'error', 'code': 'NOT_FOUND'},
                status=status.HTTP_404_NOT_FOUND
            )
        return Response({
            'status': 'success',
            'data': CompanySerializer(company).data
        })
    
    def create(self, request):
        """POST /api/v1/companies/"""
        serializer = CompanyCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        company = company_create(
            organization=request.user.organization,
            **serializer.validated_data
        )
        
        return Response(
            {'status': 'success', 'data': CompanySerializer(company).data},
            status=status.HTTP_201_CREATED
        )
```

---

## ❌ Anti-patterns

```python
# ❌ Business logika ve view
class CompanyViewSet(viewsets.ModelViewSet):
    def create(self, request):
        if Company.objects.filter(org=request.user.org).count() >= limit:
            raise Exception()  # ❌ Validace patří do service
        
        company = Company.objects.create(...)  # ❌ Create patří do service
        send_email(...)  # ❌ Side effect patří do service

# ❌ Side effect v selectoru
def company_list(organization):
    log_access(organization)  # ❌ Selector je jen pro read
    return Company.objects.filter(...)

# ❌ Chybějící tenant filter
def company_list():
    return Company.objects.all()  # ❌ NIKDY!
```
