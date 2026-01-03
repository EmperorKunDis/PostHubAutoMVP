# Pre-Commit Hook - PostHub Quality Gates

Tento hook se spouští před každým commitem a kontroluje kvalitu kódu.

## Automatické kontroly

### 1. Tenant Isolation Check (CRITICAL)

```python
# Hledej nebezpečné patterns v Python souborech
DANGEROUS_PATTERNS = [
    r'\.objects\.all\(\)',           # Chybí tenant filter
    r'\.objects\.filter\(\)$',       # Prázdný filter
    r'\.objects\.get\(id=',          # Get bez tenant
    r'\.objects\.exclude\(\)',       # Exclude bez tenant
]

SAFE_EXCEPTIONS = [
    'all_objects.all()',             # Explicitní bypass
    'User.objects',                  # User nemá tenant
    'Organization.objects',          # Organization JE tenant
    'migrations/',                   # Migrace jsou OK
]
```

**Příklady chyb:**
```python
# ❌ FAIL: Missing tenant filter
companies = Company.objects.all()

# ❌ FAIL: Filter without tenant
posts = Post.objects.filter(status='published')

# ❌ FAIL: Get without tenant
company = Company.objects.get(id=company_id)

# ✅ PASS: Proper tenant filter
companies = Company.objects.filter(organization=request.tenant)

# ✅ PASS: Chained tenant filter
posts = Post.objects.filter(
    company__organization=request.tenant,
    status='published'
)
```

### 2. Sync AI Call Detection (CRITICAL)

```python
# Hledej synchronní AI volání v HTTP handlerech
SYNC_AI_PATTERNS = [
    r'ai_gateway\.(generate|create|complete)',
    r'litellm\.(completion|acompletion)',
    r'gemini\.(generate|chat)',
    r'perplexity\.(search|query)',
    r'nanobana\.(generate|create)',
]

ALLOWED_LOCATIONS = [
    'tasks.py',                      # Celery tasks OK
    'management/commands/',          # Management commands OK
    'tests/',                        # Tests OK
]
```

**Příklady chyb:**
```python
# ❌ FAIL: Sync AI in view
class GenerateView(APIView):
    def post(self, request):
        result = ai_gateway.generate(prompt)  # BLOCKS!
        return Response(result)

# ✅ PASS: Async via Celery
class GenerateView(APIView):
    def post(self, request):
        job = create_job(...)
        generate_task.delay(job.id)  # Non-blocking
        return Response({'jobId': job.id})
```

### 3. Service Layer Pattern Check

```python
# Views nesmí obsahovat business logiku
VIEW_FORBIDDEN_PATTERNS = [
    r'\.objects\.create\(',          # Create patří do service
    r'\.objects\.update\(',          # Update patří do service  
    r'\.save\(\)',                   # Save patří do service
    r'\.delete\(\)',                 # Delete patří do service
    r'send_mail\(',                  # Side effects do service
    r'\.delay\(',                    # Task dispatch do service
]

ALLOWED_IN_VIEWS = [
    'perform_create',                # DRF hooks jsou OK
    'perform_update',
    'perform_destroy',
]
```

### 4. Secrets Detection

```python
# Hledej hardcoded secrets
SECRET_PATTERNS = [
    r'(api[_-]?key|apikey)\s*=\s*["\'][^"\']+["\']',
    r'(secret[_-]?key|secretkey)\s*=\s*["\'][^"\']+["\']',
    r'(password|passwd|pwd)\s*=\s*["\'][^"\']+["\']',
    r'sk_live_[a-zA-Z0-9]+',         # Stripe live key
    r'pk_live_[a-zA-Z0-9]+',         # Stripe public live
    r'AIza[a-zA-Z0-9_-]+',           # Google API key
]

ALLOWED_FILES = [
    '.env.example',                  # Example file OK
    'tests/',                        # Test mocks OK
    'README.md',                     # Documentation OK
]
```

### 5. camelCase API Response Check

```python
# Kontroluj JSON responses v serializers
SNAKE_CASE_IN_RESPONSE = [
    r'"[a-z]+_[a-z]+":\s*',          # snake_case key
]

# Výjimky
ALLOWED_SNAKE_CASE = [
    'source=',                       # DRF source mapping
    'read_only',                     # DRF field options
]
```

### 6. Keyword Arguments Check

```python
# Services musí používat keyword-only arguments
SERVICE_FUNCTION_PATTERN = r'def\s+\w+_(?:create|update|delete|generate)\s*\('

# Musí obsahovat *
REQUIRED_PATTERN = r'def\s+\w+\(\s*\*,'
```

---

## Výstup kontroly

```
╔══════════════════════════════════════════════════════════════╗
║                    PRE-COMMIT CHECK                          ║
╠══════════════════════════════════════════════════════════════╣
║ ✅ Tenant Isolation      : PASSED (47 files checked)        ║
║ ✅ Sync AI Detection     : PASSED (12 files checked)        ║
║ ✅ Service Layer         : PASSED (23 files checked)        ║
║ ✅ Secrets Detection     : PASSED (89 files checked)        ║
║ ❌ camelCase Responses   : FAILED                           ║
║    └─ apps/companies/serializers.py:15                      ║
║       Found: "created_at" should be "createdAt"             ║
║ ✅ Keyword Arguments     : PASSED (18 functions checked)    ║
╠══════════════════════════════════════════════════════════════╣
║ RESULT: BLOCKED - Fix 1 issue before committing             ║
╚══════════════════════════════════════════════════════════════╝
```

---

## Bypass (pouze pro emergency)

```bash
# Pouze pokud víš co děláš!
git commit --no-verify -m "EMERGENCY: [důvod]"
```

⚠️ **POZOR**: Bypass vytvoří záznam v logu a vyžaduje review.

---

## Jak opravit běžné chyby

### Tenant Isolation
```python
# Před
posts = Post.objects.filter(status='published')

# Po
posts = Post.objects.filter(
    company__organization=request.tenant,
    status='published'
)
```

### Sync AI
```python
# Před
result = ai_gateway.generate(prompt)

# Po
job = generation_job_create(organization=org, input_data=data)
generate_content_task.delay(str(job.id))
```

### camelCase
```python
# Před
class PostSerializer(serializers.ModelSerializer):
    class Meta:
        fields = ['id', 'created_at']

# Po
class PostSerializer(serializers.ModelSerializer):
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    
    class Meta:
        fields = ['id', 'createdAt']
```
