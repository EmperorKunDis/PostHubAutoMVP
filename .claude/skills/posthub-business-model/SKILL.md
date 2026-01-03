# SKILL: PostHub Business Model

## 🎯 Základní pravidlo

**SUPERVISOR = JEDINÝ PLATÍCÍ UŽIVATEL**

---

## 👥 User Hierarchy

```
ADMIN (Platform Owner)
  │
  └── MANAGER (Team Lead)
        │
        └── MARKETER (Content Manager)
              │
              └── SUPERVISOR (Client - PAYS!) 💳
                    │
                    └── ORGANIZATION (Account + Billing)
                          │
                          ├── COMPANY 1
                          ├── COMPANY 2
                          └── COMPANY 3
```

---

## 🏢 Entity Relationships

### Kdo patří komu:

| Entity | Parent | Má Billing? |
|--------|--------|-------------|
| User (Supervisor) | - | ❌ |
| Organization | User | ✅ ANO |
| Company | Organization | ❌ |
| Persona | Company | ❌ |
| Topic | Company | ❌ |
| BlogPost | Company | ❌ |
| SocialPost | Company | ❌ |

### Foreign Keys:

```python
User.organization → Organization
User.assigned_marketer → User
User.manager → User

Organization.owner → User (Supervisor)

Company.organization → Organization

Persona.company → Company
Topic.company → Company
BlogPost.company → Company
SocialPost.company → Company
```

---

## 💳 Billing Model

### Kde je subscription?

**NA ORGANIZATION!**

```python
class Organization(BaseModel):
    owner = models.OneToOneField(User)  # Supervisor
    
    # Billing
    stripe_customer_id = models.CharField(...)
    stripe_subscription_id = models.CharField(...)
    subscription_status = models.CharField(...)  # trialing, active, ...
    subscription_plan = models.CharField(...)    # trial, basic, pro, enterprise
    
    # Limity podle plánu
    max_companies = models.IntegerField(default=1)
```

### Tier limity:

| Tier | Cena | Max Companies | Personas/Company | Platformy | Příspěvků/měs |
|------|------|---------------|------------------|-----------|---------------|
| Trial | Zdarma (30 dní) | 1 | 2 | 3 | 8 |
| Basic | 990 Kč/měs | 1 | 2 | 3 | 8 |
| Pro | 2 490 Kč/měs | 1 | 4 | 6 | 16 |
| Enterprise | 7 490 Kč/měs | 3 | 6 | Všechny | 72 |

### Add-ony:

| Služba | Popis | Cena |
|--------|-------|------|
| Extra Supervisor | Další supervisor pro firmu | 299 Kč/měs |
| Extra Persona | Další persona nad limit | 199 Kč/měs |
| Extra Jazyk | Generování v dalším jazyce | 499 Kč/měs |
| Extra Vizuál | Další vizuál na téma | 99 Kč/měs |
| Extra Platforma | Další sociální síť | 199 Kč/měs |
| Extra Marketer | Další marketer pro správu | 599 Kč/měs |
| Extra 1GB Storage | Dodatečné úložiště | 49 Kč/měs |
| Extra Regenerace | Další regenerace měsíčně | 149 Kč/měs |

---

## 🏭 Company vs Organization

### Organization = Účet Supervisora
- Obsahuje billing (Stripe)
- Obsahuje subscription
- Obsahuje limity
- 1 Supervisor = 1 Organization

### Company = Jednotlivá firma
- Patří pod Organization
- Má vlastní Company DNA
- Má vlastní Personas
- Má vlastní Content
- 1 Organization = 1-3 Companies (podle tieru)

---

## ❌ NIKDY NEDĚLEJ

```python
# Company NEMÁ billing!
company.stripe_customer_id  # ❌ NEEXISTUJE

# Persona nepatří Organization!
class Persona:
    organization = FK(Organization)  # ❌ ŠPATNĚ!

# Content nepatří Organization!
BlogPost.objects.filter(organization=org)  # ❌ ŠPATNĚ!

# Ultimate tier neexistuje!
subscription_plan = 'ultimate'  # ❌ ŠPATNĚ - použij 'enterprise'
```

---

## ✅ VŽDY DĚLEJ

```python
# Billing je na Organization
organization.subscription_plan  # 'trial', 'basic', 'pro', 'enterprise'
organization.stripe_customer_id

# Content patří Company
class Persona:
    company = FK(Company)  # ✅ SPRÁVNĚ

# Filtruj přes Company
Persona.objects.filter(company=selected_company)
BlogPost.objects.filter(company=selected_company)

# Kontrola limitu
if not organization.can_add_company():
    raise TierLimitExceeded()
```

---

## 🔐 Tenant Isolation

**DVĚ ÚROVNĚ:**

1. **Organization** = billing tenant
2. **Company** = content tenant

```python
# Pro billing operace:
organization = request.user.organization

# Pro content operace - vyžaduj company context:
company = get_current_company(request)  # z URL, session, nebo query param
personas = Persona.objects.filter(company=company)
```

---

## 📝 Registration Flow

```python
def supervisor_register(email, password, first_name, last_name):
    # 1. Vytvoř User
    user = User.objects.create_user(
        email=email,
        password=password,
        role='supervisor',
    )
    
    # 2. Vytvoř Organization (účet) - začíná na trial
    organization = Organization.objects.create(
        owner=user,
        name=f"{first_name}'s Organization",
        subscription_status='trialing',
        subscription_plan='trial',
        max_companies=1,  # Trial má 1 firmu
    )
    
    # 3. Propoj
    user.organization = organization
    user.save()
    
    # 4. Auto-assign k Marketerovi
    auto_assign_supervisor_to_marketer(user)
    
    return user
    # → Redirect to onboarding wizard
```

---

## 📝 Company Creation Flow

```python
def company_create(organization, name, website=''):
    # 1. Kontrola limitu podle tieru
    tier_limits = {
        'trial': 1,
        'basic': 1,
        'pro': 1,
        'enterprise': 3,
    }
    max_allowed = tier_limits.get(organization.subscription_plan, 1)
    
    if organization.companies.count() >= max_allowed:
        raise TierLimitExceeded("Upgrade to Enterprise or buy add-on")
    
    # 2. Vytvoř Company
    company = Company.objects.create(
        organization=organization,
        name=name,
        slug=slugify(name),
        status='onboarding',
    )
    
    # 3. Vytvoř prázdné DNA
    CompanyDNA.objects.create(company=company)
    
    return company
    # → Redirect to company onboarding
```

---

## Quick Reference

```python
# Je user Supervisor?
user.role == 'supervisor'

# Má Supervisor aktivní subscription?
user.organization.subscription_status == 'active'

# Jaký má tier?
user.organization.subscription_plan  # 'trial', 'basic', 'pro', 'enterprise'

# Kolik firem může mít?
tier_company_limits = {'trial': 1, 'basic': 1, 'pro': 1, 'enterprise': 3}
max_companies = tier_company_limits[user.organization.subscription_plan]

# Kolik person může mít na firmu?
tier_persona_limits = {'trial': 2, 'basic': 2, 'pro': 4, 'enterprise': 6}
max_personas = tier_persona_limits[user.organization.subscription_plan]

# Může přidat další firmu?
user.organization.can_add_company()

# Získej všechny firmy Supervisora
user.organization.companies.all()

# Získej persony pro konkrétní firmu
company.personas.all()
```
