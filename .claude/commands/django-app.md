# Django App Command

Vytvoří novou Django app podle PostHub konvencí.

## Použití
```
/project:django-app <app_name>
```

## Co vytvoří

```
backend/apps/{app_name}/
├── __init__.py
├── models.py         # Data modely
├── services.py       # Business logika (CREATE, UPDATE, DELETE)
├── selectors.py      # Read operace (GET, LIST)
├── apis.py           # DRF ViewSets
├── serializers.py    # DRF Serializers
├── urls.py           # URL routing
├── admin.py          # Admin registrace
├── permissions.py    # Custom permissions
└── tests/
    ├── __init__.py
    ├── test_models.py
    ├── test_services.py
    └── test_apis.py
```

## Příklad
```bash
/project:django-app companies
```

## Konvence

### models.py
```python
from apps.core.models import TenantAwareModel

class Company(TenantAwareModel):
    """Firma pod Organization."""
    name = models.CharField(max_length=255)
    # ... další fields
```

### services.py
```python
def company_create(
    *,
    organization: Organization,
    name: str,
) -> Company:
    """Vytvoří novou Company."""
    # Business logika
```

### selectors.py
```python
def company_list(
    *,
    organization: Organization,
) -> QuerySet[Company]:
    """Vrátí companies pro organization."""
    return Company.objects.filter(organization=organization)
```

### apis.py
```python
class CompanyViewSet(viewsets.ModelViewSet):
    serializer_class = CompanySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return company_list(organization=self.request.user.organization)
```
