# Setup Project Command

Inicializace PostHub projektu od nuly.

## Použití
```
/project:setup-project
```

## Co udělá

1. Vytvoří adresářovou strukturu:
```
PostHub/
├── backend/
│   ├── apps/
│   │   ├── core/
│   │   ├── users/
│   │   ├── organizations/
│   │   ├── companies/
│   │   ├── personas/
│   │   ├── content/
│   │   ├── billing/
│   │   └── ai_gateway/
│   ├── config/
│   │   ├── settings/
│   │   ├── urls.py
│   │   └── celery.py
│   ├── requirements/
│   └── manage.py
├── frontend/
│   └── src/
├── docker-compose.yml
└── .env.example
```

2. Inicializuje Django projekt
3. Nastaví docker-compose
4. Vytvoří základní requirements

## Prerekvizity
- Docker & Docker Compose
- Python 3.12+
- Node.js 20+

## Parametry
Žádné - použije výchozí nastavení
