# API Endpoint Command

Vytvoří kompletní API endpoint včetně testů.

## Použití
```
/project:api-endpoint <app_name> <action>
```

## Akce
- `list` - GET /api/v1/{resources}/
- `retrieve` - GET /api/v1/{resources}/{id}/
- `create` - POST /api/v1/{resources}/
- `update` - PUT/PATCH /api/v1/{resources}/{id}/
- `delete` - DELETE /api/v1/{resources}/{id}/
- `custom` - Custom action

## Příklad
```bash
/project:api-endpoint companies create
```

## Co vytvoří/upraví

### serializers.py
```python
class CompanyCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)
    website = serializers.URLField(required=False)
    
    def validate_name(self, value):
        # Custom validation
        return value
```

### apis.py
```python
class CompanyViewSet(viewsets.ModelViewSet):
    @action(detail=False, methods=['post'])
    def create(self, request):
        serializer = CompanyCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        company = company_create(
            organization=request.user.organization,
            **serializer.validated_data
        )
        
        return Response(
            CompanySerializer(company).data,
            status=status.HTTP_201_CREATED
        )
```

### tests/test_apis.py
```python
class TestCompanyCreate:
    def test_create_success(self, authenticated_client):
        response = authenticated_client.post('/api/v1/companies/', {
            'name': 'Test Company'
        })
        assert response.status_code == 201
    
    def test_create_unauthorized(self, api_client):
        response = api_client.post('/api/v1/companies/', {})
        assert response.status_code == 401
```

## Response Format
Všechny responses používají wrapper:
```json
{
  "status": "success",
  "data": {...},
  "message": "Company created",
  "meta": {}
}
```
