# SKILL: PostHub User Hierarchy & Billing

## Overview

Tento skill definuje SPRÁVNOU hierarchii uživatelů a billing model pro PostHub.

---

## 👥 User Hierarchy

```
ADMIN (Vlastník platformy)
  │
  │   Vytváří Managers a Marketers
  │
  └── MANAGER (Zaměstnanec)
        │
        │   Vede tým Marketerů
        │
        └── MARKETER (Zaměstnanec)
              │
              │   Stará se o přiřazené Supervisory
              │   Systém automaticky přiřazuje!
              │
              └── SUPERVISOR (Klient) 💳
                    │
                    │   Registruje se SÁM
                    │   Zakládá Organization (svou firmu)
                    │   PLATÍ subscription
                    │
                    └── ORGANIZATION (Firma Supervisora)
```

---

## Kdo je kdo?

| Role | Kdo vytváří | Platí? | Má Organization? |
|------|-------------|--------|------------------|
| **Admin** | - | ❌ | ❌ (vlastní platformu) |
| **Manager** | Admin | ❌ | ❌ (zaměstnanec) |
| **Marketer** | Admin/Manager | ❌ | ❌ (zaměstnanec) |
| **Supervisor** | SÁM SE REGISTRUJE | ✅ ANO! | ✅ ANO |

---

## User Model

```python
class UserRole(models.TextChoices):
    ADMIN = 'admin', 'Admin'
    MANAGER = 'manager', 'Manager'
    MARKETER = 'marketer', 'Marketer'
    SUPERVISOR = 'supervisor', 'Supervisor'

class User(AbstractBaseUser):
    role = models.CharField(
        max_length=20,
        choices=UserRole.choices,
        default=UserRole.SUPERVISOR,
    )
    
    # Pro Supervisory - jejich firma
    organization = models.ForeignKey(
        'organizations.Organization',
        null=True, blank=True,
        related_name='members',
    )
    
    # Pro Marketery - jejich Manager
    manager = models.ForeignKey(
        'self',
        null=True, blank=True,
        related_name='marketers',
    )
    
    # Pro Supervisory - přiřazený Marketer
    assigned_marketer = models.ForeignKey(
        'self',
        null=True, blank=True,
        related_name='assigned_supervisors',
    )
```

---

## Organization = Firma Supervisora

**Organization NENÍ agentura!** Organization je firma klienta (Supervisora).

```python
class SubscriptionPlan(models.TextChoices):
    TRIAL = 'trial', 'Trial'
    BASIC = 'basic', 'Basic'
    PRO = 'pro', 'Pro'
    ENTERPRISE = 'enterprise', 'Enterprise'  # ⚠️ NE "ultimate"!

class Organization(BaseModel):
    # Vlastník = Supervisor
    owner = models.ForeignKey('users.User', related_name='owned_organizations')
    
    # BILLING - Organization PLATÍ!
    stripe_customer_id = models.CharField(max_length=255, blank=True)
    stripe_subscription_id = models.CharField(max_length=255, blank=True)
    subscription_status = models.CharField(choices=SubscriptionStatus.choices)
    subscription_plan = models.CharField(choices=SubscriptionPlan.choices)
    
    # Trial
    trial_ends_at = models.DateTimeField(null=True)
    
    # Company info
    name = models.CharField(max_length=255)
    website = models.URLField(blank=True)
    industry = models.CharField(max_length=100, blank=True)
```

---

## Pricing Tiers & Limity

| Tier | Cena | Max Firms | Personas/Firma | Platformy | Příspěvků/měs |
|------|------|-----------|----------------|-----------|---------------|
| Trial | Zdarma (30 dní) | 1 | 2 | 3 | 8 |
| Basic | 990 Kč/měs | 1 | 2 | 3 | 8 |
| Pro | 2 490 Kč/měs | 1 | 4 | 6 | 16 |
| Enterprise | 7 490 Kč/měs | 3 | 6 | Všechny | 72 |

### Tier Limits v kódu

```python
TIER_LIMITS = {
    'trial': {
        'max_companies': 1,
        'max_personas_per_company': 2,
        'max_platforms': 3,
        'monthly_posts': 8,
    },
    'basic': {
        'max_companies': 1,
        'max_personas_per_company': 2,
        'max_platforms': 3,
        'monthly_posts': 8,
    },
    'pro': {
        'max_companies': 1,
        'max_personas_per_company': 4,
        'max_platforms': 6,
        'monthly_posts': 16,
    },
    'enterprise': {
        'max_companies': 3,
        'max_personas_per_company': 6,
        'max_platforms': None,  # Všechny
        'monthly_posts': 72,
    },
}
```

---

## Registration Flow

### Supervisor (Klient)
```python
# Supervisor se registruje SÁM přes web
def register_supervisor(*, email, password, first_name, last_name):
    user = User.objects.create_user(
        email=email,
        password=password,
        role=UserRole.SUPERVISOR,  # VŽDY Supervisor!
    )
    
    # Automaticky vytvořit Organization s trial
    organization = Organization.objects.create(
        owner=user,
        name=f"{first_name}'s Organization",
        subscription_plan='trial',
        subscription_status='trialing',
    )
    user.organization = organization
    user.save()
    
    return user
    # → Přesměrován na onboarding wizard
```

### Manager/Marketer (Zaměstnanci)
```python
# Admin vytváří Managera
def create_manager(*, email, password, created_by: User):
    if created_by.role != UserRole.ADMIN:
        raise PermissionDenied()
    return User.objects.create_user(
        email=email,
        password=password,
        role=UserRole.MANAGER,
    )

# Admin nebo Manager vytváří Marketera
def create_marketer(*, email, password, manager: User, created_by: User):
    if created_by.role not in [UserRole.ADMIN, UserRole.MANAGER]:
        raise PermissionDenied()
    return User.objects.create_user(
        email=email,
        password=password,
        role=UserRole.MARKETER,
        manager=manager,
    )
```

---

## Auto-Assignment

Když Supervisor dokončí onboarding, systém ho automaticky přiřadí k Marketerovi:

```python
def auto_assign_supervisor_to_marketer(*, supervisor: User):
    """Přiřadí Supervisora k nejméně vytíženému Marketerovi."""
    
    # Najdi Marketera s nejmenším počtem Supervisorů
    marketer = User.objects.filter(
        role=UserRole.MARKETER,
        is_active=True,
    ).annotate(
        count=Count('assigned_supervisors')
    ).order_by('count').first()
    
    supervisor.assigned_marketer = marketer
    supervisor.save()
```

---

## Permissions

```python
ROLE_HIERARCHY = {
    'admin': 4,
    'manager': 3,
    'marketer': 2,
    'supervisor': 1,
}

class CanAccessOrganization(BasePermission):
    def has_object_permission(self, request, view, obj):
        user = request.user
        org = obj.organization if hasattr(obj, 'organization') else obj
        
        if user.role == 'admin':
            return True  # Admin vidí vše
        
        if user.role == 'manager':
            # Vidí orgy svých Marketerů
            return org.owner.assigned_marketer.manager == user
        
        if user.role == 'marketer':
            # Vidí orgy svých Supervisorů
            return org.owner.assigned_marketer == user
        
        if user.role == 'supervisor':
            # Vidí pouze svou org
            return org.owner == user
        
        return False
```

---

## ❌ NIKDY NEDĚLEJ

```python
# Supervisor se registruje SÁM - ty ho nevytváříš!
admin.create_supervisor()  # ❌ ŠPATNĚ

# Organization NENÍ agentura s klienty!
organization.companies  # ❌ ŠPATNĚ - Organization JE firma

# Organization NENÍ reseller!
organization.commission_rate  # ❌ ŠPATNĚ - Supervisor platí, nedostává provizi

# "Ultimate" tier NEEXISTUJE!
subscription_plan = 'ultimate'  # ❌ ŠPATNĚ - použij 'enterprise'
```

## ✅ VŽDY DĚLEJ

```python
# Supervisor se registruje sám
register_supervisor(email='client@firma.cz', password='...')  # ✅

# Organization patří Supervisorovi
org.owner  # ✅ = Supervisor
org.subscription_status  # ✅ = 'active'
org.subscription_plan  # ✅ = 'trial', 'basic', 'pro', 'enterprise'

# Auto-assignment
auto_assign_supervisor_to_marketer(supervisor=user)  # ✅

# Tenant isolation - Organization scope
Persona.objects.filter(organization=request.user.organization)  # ✅
```

---

## Onboarding Flow (5 kroků)

```
1. Supervisor se registruje (email + heslo)
2. Email verification
3. Onboarding wizard:
   a. Company Search - Vyhledání firmy (Google Places)
   b. Company Info - Doplnění detailů
   c. DNA Review - AI scrape + úprava brand DNA
   d. Persona Generation - AI vygeneruje 6 person
   e. Persona Selection - Výběr 1-3 person pro tvorbu obsahu
4. Auto-assignment k Marketerovi
5. Dashboard
```

---

## Quick Reference

```python
# Je user Admin?
user.role == 'admin'
user.is_admin  # property

# Je user platící klient?
user.role == 'supervisor' and user.organization.subscription_status == 'active'

# Jaký má tier?
user.organization.subscription_plan  # 'trial', 'basic', 'pro', 'enterprise'

# Získej Supervisory pro Marketera
marketer.assigned_supervisors.all()

# Získej Marketery pro Managera
manager.marketers.all()

# Organizace Supervisora
supervisor.organization
supervisor.organization.subscription_plan

# Kontrola limitu
from apps.organizations.constants import TIER_LIMITS
limits = TIER_LIMITS[org.subscription_plan]
if org.companies.count() >= limits['max_companies']:
    raise TierLimitExceeded()
```
