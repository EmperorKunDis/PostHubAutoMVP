# PostHub

**Multi-tenant SaaS platform for managing and AI-generating social media content.**

PostHub lets users plan, generate, and publish social media posts from a single platform. Heavier operations — AI text generation and media processing — run asynchronously in the background, with job status updates streamed to the UI in real time.

## Why PostHub?

PostHub is built for companies and agencies that manage social media content for multiple clients or brands at once. Instead of running a separate installation per client, PostHub keeps tenants isolated within a single deployment. Asynchronous job processing and Stripe-based subscriptions turn it from an internal tool into a billable product from day one.

## Features

- **Multi-tenant architecture** — isolate data and content across multiple clients/brands within one installation
- **AI-powered content generation** — generate social media post copy using AI
- **Media processing** — background handling of media assets tied to posts
- **Post scheduling & publishing** — plan and publish content to social networks
- **Asynchronous task processing** — long-running operations (generation, media processing) run in the background via Celery
- **Real-time task status updates** — UI reflects background job progress live
- **Stripe subscriptions** — subscription-based billing tied to feature access

## Tech Stack

- **Backend**: Django, Django REST Framework
- **Task Queue**: Celery
- **Database**: PostgreSQL
- **Frontend**: Angular
- **Payments**: Stripe
- **Languages**: Python, TypeScript, JavaScript, HTML, SCSS
- **Infrastructure**: Docker, Shell scripts

## Installation

> TODO: Add detailed setup instructions (environment variables, Docker Compose setup, database migrations, Celery/Redis broker configuration, Stripe API keys, etc.)

```bash
# Clone the repository
git clone https://github.com/EmperorKunDis/PostHubAutoMVP.git
cd PostHubAutoMVP

# TODO: backend setup (virtualenv, requirements install, .env configuration)
# TODO: database setup (PostgreSQL connection, migrations)
# TODO: Celery worker & broker (Redis) setup
# TODO: frontend setup (npm install, Angular dev server)
# TODO: Stripe configuration (API keys, webhooks)
```

## Usage

> TODO: Add instructions for running the backend, frontend, and Celery workers locally (e.g. `python manage.py runserver`, `celery -A <project> worker`, `ng serve`), plus how to access the app.

## Contributing

> TODO: Add contribution guidelines if the project accepts external contributions.

---

## Česky

# PostHub

**Multi-tenant SaaS platforma pro správu a AI generování obsahu na sociální sítě.**

PostHub umožňuje uživatelům plánovat, generovat a publikovat příspěvky na sociální sítě z jedné platformy. Náročnější operace — generování textů pomocí AI a zpracování médií — běží asynchronně na pozadí, přičemž stav úloh se v UI aktualizuje v reálném čase.

## Proč PostHub?

PostHub je určen firmám a agenturám, které správují obsah na sociálních sítích pro víc klientů nebo značek zároveň. Místo provozování samostatné instalace pro každého klienta umožňuje PostHub oddělit data jednotlivých zákazníků v rámci jedné instalace. Asynchronní zpracování úloh a předplatné přes Stripe z něj dělají produkt s fakturací, nikoli jen interní nástroj.

## Funkce

- **Multi-tenant architektura** — oddělení dat a obsahu mezi klienty/značkami v rámci jedné instalace
- **AI generování obsahu** — generování textů příspěvků pomocí AI
- **Zpracování médií** — zpracování mediálních souborů k příspěvkům na pozadí
- **Plánování a publikování příspěvků** — plánování a publikace obsahu na sociální sítě
- **Asynchronní zpracování úloh** — dlouhotrvající operace (generování, zpracování médií) běží na pozadí přes Celery
- **Real-time aktualizace stavu úloh** — UI zobrazuje průběh úloh na pozadí v reálném čase
- **Stripe předplatné** — fakturace formou předplatného navázaná na přístup k funkcím

## Technologie

- **Backend**: Django, Django REST Framework
- **Task queue**: Celery
- **Databáze**: PostgreSQL
- **Frontend**: Angular
- **Platby**: Stripe
- **Jazyky**: Python, TypeScript, JavaScript, HTML, SCSS
- **Infrastruktura**: Docker, Shell skripty

## Instalace

> TODO: Doplnit podrobný postup instalace (proměnné prostředí, nastavení Docker Compose, databázové migrace, konfigurace Celery/Redis brokeru, Stripe API klíče apod.)

```bash
# Naklonování repozitáře
git clone https://github.com/EmperorKunDis/PostHubAutoMVP.git
cd PostHubAutoMVP

# TODO: nastavení backendu (virtualenv, instalace requirements, konfigurace .env)
# TODO: nastavení databáze (připojení k PostgreSQL, migrace)
# TODO: nastavení Celery workeru a brokeru (Redis)
# TODO: nastavení frontendu (npm install, Angular dev server)
# TODO: konfigurace Stripe (API klíče, webhooky)
```

## Použití

> TODO: Doplnit instrukce pro lokální spuštění backendu, frontendu a Celery workerů (např. `python manage.py runserver`, `celery -A <project> worker`, `ng serve`) a jak se do aplikace přihlásit.

## Přispívání

> TODO: Doplnit pravidla pro přispívání, pokud projekt přijímá externí příspěvky.