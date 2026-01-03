# PostHubMore Fix Recommendations

> **Document Type:** Step-by-Step Fix Guide
> **Created:** January 2026
> **Time to Fix All Issues:** ~60 minutes (~25 minutes for critical issues only)

---

## Quick Start (TL;DR)

If you're in a hurry, run this script to fix all critical issues:

```bash
#!/bin/bash
# Quick setup script - run from project root

# 1. Create environment file
cp .env.example .env

# 2. Update hostnames for local development
sed -i '' 's/POSTGRES_HOST=postgres/POSTGRES_HOST=localhost/g' .env
sed -i '' 's|REDIS_URL=redis://redis:|REDIS_URL=redis://localhost:|g' .env
sed -i '' 's|REDIS_CACHE_URL=redis://redis:|REDIS_CACHE_URL=redis://localhost:|g' .env
sed -i '' 's|CELERY_BROKER_URL=redis://redis:|CELERY_BROKER_URL=redis://localhost:|g' .env
sed -i '' 's|CELERY_RESULT_BACKEND=redis://redis:|CELERY_RESULT_BACKEND=redis://localhost:|g' .env

# 3. Start infrastructure
docker run -d --name postgres -p 5432:5432 \
  -e POSTGRES_USER=posthub \
  -e POSTGRES_PASSWORD=posthub_dev \
  -e POSTGRES_DB=posthub \
  pgvector/pgvector:pg16

docker run -d --name redis -p 6379:6379 redis:7-alpine

# 4. Setup backend
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements/development.txt
python manage.py migrate
cd ..

# 5. Setup frontend
cd frontend
npm install
cd ..

echo "Setup complete! Run 'cd backend && source .venv/bin/activate && python manage.py runserver' to start"
```

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Phase 1: Environment Configuration](#phase-1-environment-configuration)
3. [Phase 2: Infrastructure Services](#phase-2-infrastructure-services)
4. [Phase 3: Backend Setup](#phase-3-backend-setup)
5. [Phase 4: Frontend Setup](#phase-4-frontend-setup)
6. [Phase 5: Optional Improvements](#phase-5-optional-improvements)
7. [Verification](#verification)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before starting, ensure you have:

| Requirement | Check Command | Expected |
|-------------|---------------|----------|
| Docker | `docker --version` | Docker version 20+ |
| Python 3.12 | `python3.12 --version` | Python 3.12.x |
| Node.js 20+ | `node --version` | v20.x or higher |
| npm | `npm --version` | 10.x or higher |

### Installing Prerequisites

<details>
<summary><strong>macOS (with Homebrew)</strong></summary>

```bash
# Install Docker Desktop
brew install --cask docker

# Install Python 3.12
brew install python@3.12

# Install Node.js 20
brew install node@20

# Verify installations
docker --version
python3.12 --version
node --version
```

</details>

<details>
<summary><strong>Ubuntu/Debian</strong></summary>

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Python 3.12
sudo apt update
sudo apt install -y software-properties-common
sudo add-apt-repository ppa:deadsnakes/ppa
sudo apt install -y python3.12 python3.12-venv

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

</details>

<details>
<summary><strong>Using pyenv (Any Platform)</strong></summary>

```bash
# Install pyenv
curl https://pyenv.run | bash

# Add to shell profile
echo 'export PYENV_ROOT="$HOME/.pyenv"' >> ~/.bashrc
echo 'command -v pyenv >/dev/null || export PATH="$PYENV_ROOT/bin:$PATH"' >> ~/.bashrc
echo 'eval "$(pyenv init -)"' >> ~/.bashrc

# Restart shell, then install Python 3.12
pyenv install 3.12
pyenv local 3.12
```

</details>

---

## Phase 1: Environment Configuration

**Time Required:** 5 minutes
**Fixes:** RC-01 (Missing .env), RC-08 (Docker hostnames)

### Step 1.1: Create Environment File

```bash
# Navigate to project root
cd /path/to/PostHubMore

# Copy the environment template
cp .env.example .env

# Verify the file was created
ls -la .env
```

**Expected Output:** `-rw-r--r--  1 user  staff  2048 Jan  1 00:00 .env`

### Step 1.2: Update Hostnames for Local Development

The default `.env.example` uses Docker service names. For local development, update to localhost:

```bash
# Edit .env and change these values:

# FROM (Docker hostnames):
POSTGRES_HOST=postgres
REDIS_URL=redis://redis:6379/0
REDIS_CACHE_URL=redis://redis:6379/1
CELERY_BROKER_URL=redis://redis:6379/0
CELERY_RESULT_BACKEND=redis://redis:6379/0

# TO (Local hostnames):
POSTGRES_HOST=localhost
REDIS_URL=redis://localhost:6379/0
REDIS_CACHE_URL=redis://localhost:6379/1
CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/0
```

**One-liner with sed (macOS):**

```bash
sed -i '' -e 's/POSTGRES_HOST=postgres/POSTGRES_HOST=localhost/' \
          -e 's|redis://redis:|redis://localhost:|g' .env
```

**One-liner with sed (Linux):**

```bash
sed -i -e 's/POSTGRES_HOST=postgres/POSTGRES_HOST=localhost/' \
       -e 's|redis://redis:|redis://localhost:|g' .env
```

### Step 1.3: Set Debug Mode

Ensure development mode is enabled:

```bash
# Verify DEBUG is set to True
grep "DEBUG=" .env

# If not True, update it
sed -i '' 's/DEBUG=False/DEBUG=True/' .env  # macOS
sed -i 's/DEBUG=False/DEBUG=True/' .env     # Linux
```

### Step 1.4: Generate a Secret Key (if needed)

```bash
# Check if SECRET_KEY has a placeholder
grep "SECRET_KEY=" .env

# If it says 'your-secret-key-here' or similar, generate a real one:
python3 -c "from django.core.management.utils import get_random_secret_key; print(f'SECRET_KEY={get_random_secret_key()}')"

# Copy the output and replace the SECRET_KEY line in .env
```

**Verification:**

```bash
test -f .env && echo "SUCCESS: .env exists" || echo "FAILED: .env missing"
grep "POSTGRES_HOST=localhost" .env && echo "SUCCESS: Hostname correct" || echo "WARNING: Check POSTGRES_HOST"
```

---

## Phase 2: Infrastructure Services

**Time Required:** 7 minutes
**Fixes:** RC-06 (PostgreSQL), RC-07 (Redis)

### Option A: Using Docker Containers (Recommended)

#### Step 2.1: Check for Port Conflicts

```bash
# Check if ports are already in use
lsof -i :5432 2>/dev/null && echo "WARNING: Port 5432 in use" || echo "Port 5432 available"
lsof -i :6379 2>/dev/null && echo "WARNING: Port 6379 in use" || echo "Port 6379 available"
```

**If ports are in use:**

```bash
# Stop existing PostgreSQL
brew services stop postgresql@16  # macOS
sudo systemctl stop postgresql    # Linux

# Stop existing Redis
brew services stop redis          # macOS
sudo systemctl stop redis         # Linux
```

#### Step 2.2: Start PostgreSQL Container

```bash
docker run -d \
  --name posthub-postgres \
  -p 5432:5432 \
  -e POSTGRES_USER=posthub \
  -e POSTGRES_PASSWORD=posthub_dev \
  -e POSTGRES_DB=posthub \
  -v posthub_postgres_data:/var/lib/postgresql/data \
  pgvector/pgvector:pg16
```

**Verify PostgreSQL is running:**

```bash
# Wait a few seconds for startup, then check
sleep 5
docker exec posthub-postgres pg_isready -U posthub
```

**Expected Output:** `posthub-postgres:5432 - accepting connections`

#### Step 2.3: Start Redis Container

```bash
docker run -d \
  --name posthub-redis \
  -p 6379:6379 \
  redis:7-alpine
```

**Verify Redis is running:**

```bash
docker exec posthub-redis redis-cli ping
```

**Expected Output:** `PONG`

### Option B: Using Homebrew Services (macOS only)

```bash
# Install and start PostgreSQL
brew install postgresql@16 pgvector
brew services start postgresql@16

# Create database and user
createuser posthub
createdb posthub -O posthub

# Install and start Redis
brew install redis
brew services start redis
```

### Option C: Using Docker Compose (Infrastructure Only)

Create a minimal `docker-compose.dev.yml`:

```yaml
# docker-compose.dev.yml
version: '3.8'

services:
  postgres:
    image: pgvector/pgvector:pg16
    ports:
      - "127.0.0.1:5432:5432"
    environment:
      POSTGRES_USER: posthub
      POSTGRES_PASSWORD: posthub_dev
      POSTGRES_DB: posthub
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U posthub"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "127.0.0.1:6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

**Start with:**

```bash
docker-compose -f docker-compose.dev.yml up -d
```

**Verification:**

```bash
# Check both containers
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

**Expected Output:**

```
NAMES              STATUS           PORTS
posthub-redis      Up 2 minutes     0.0.0.0:6379->6379/tcp
posthub-postgres   Up 2 minutes     0.0.0.0:5432->5432/tcp
```

---

## Phase 3: Backend Setup

**Time Required:** 12 minutes
**Fixes:** RC-02 (Python 3.12), RC-03 (No venv), RC-04 (Dependencies)

### Step 3.1: Create Python Virtual Environment

```bash
cd backend

# Create virtual environment with Python 3.12
python3.12 -m venv .venv

# Verify it was created
ls -la .venv/
```

**Expected Output:** Directories including `bin`, `include`, `lib`

### Step 3.2: Activate Virtual Environment

```bash
# Activate (bash/zsh)
source .venv/bin/activate

# Verify activation
which python
```

**Expected Output:** `/path/to/PostHubMore/backend/.venv/bin/python`

### Step 3.3: Install Python Dependencies

```bash
# Upgrade pip first
pip install --upgrade pip

# Install development dependencies
pip install -r requirements/development.txt
```

**This will take 3-5 minutes.** Watch for any errors.

**Common Issues:**

| Error | Solution |
|-------|----------|
| `psycopg build failed` | Install libpq: `brew install libpq` (macOS) or `sudo apt install libpq-dev` (Linux) |
| `Could not build wheels` | Install build tools: `xcode-select --install` (macOS) |

### Step 3.4: Run Database Migrations

```bash
# Apply all migrations
python manage.py migrate

# Verify migrations
python manage.py showmigrations | grep -E "^\[X\]" | wc -l
```

**Expected Output:** All migrations should show `[X]` (applied)

### Step 3.5: Run Django System Check

```bash
python manage.py check
```

**Expected Output:** `System check identified no issues (0 silenced).`

### Step 3.6: Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

Follow the prompts to create an admin user.

### Step 3.7: Test Backend Startup

```bash
# Start development server
python manage.py runserver
```

**Expected Output:**

```
Watching for file changes with StatReloader
Performing system checks...

System check identified no issues (0 silenced).
January 01, 2026 - 00:00:00
Django version 5.0.x, using settings 'config.settings.development'
Starting development server at http://127.0.0.1:8000/
Quit the server with CONTROL-C.
```

**Verification:**

```bash
# In another terminal
curl http://localhost:8000/healthz/
```

**Expected Output:** `{"status": "ok"}` or similar health response

---

## Phase 4: Frontend Setup

**Time Required:** 5 minutes
**Fixes:** RC-05 (node_modules missing)

### Step 4.1: Navigate to Frontend Directory

```bash
cd frontend
```

### Step 4.2: Install npm Dependencies

```bash
npm install
```

**This will take 2-3 minutes** depending on your internet connection.

**Expected Output:**

```
added 1234 packages, and audited 1234 packages in 2m 30s
found 0 vulnerabilities
```

### Step 4.3: Verify Installation

```bash
# Check node_modules exists
ls -la node_modules | head -5

# Run linting to verify setup
npm run lint
```

### Step 4.4: Start Frontend Development Server

```bash
npm run start
```

**Expected Output:**

```
** Angular Live Development Server is listening on localhost:4200, open your browser on http://localhost:4200/ **

✔ Compiled successfully.
```

**Verification:**

```bash
# In another terminal
curl -s http://localhost:4200 | head -5
```

---

## Phase 5: Optional Improvements

**Time Required:** 35 minutes total
**Priority:** Low to Medium

### 5.1: Fix Angular CLI Version in Dockerfiles (RC-09)

**Time:** 2 minutes
**Priority:** MEDIUM (affects Docker builds only)

```bash
# Update frontend/Dockerfile
sed -i '' 's/@angular\/cli@17/@angular\/cli@19/g' frontend/Dockerfile

# Update frontend/Dockerfile.dev (if exists)
sed -i '' 's/@angular\/cli@17/@angular\/cli@19/g' frontend/Dockerfile.dev
```

**Verify:**

```bash
grep "angular/cli" frontend/Dockerfile*
```

### 5.2: Create docker-compose.dev.yml (RC-10)

**Time:** 30 minutes
**Priority:** MEDIUM (improves developer experience)

Create `docker-compose.dev.yml` in project root:

```yaml
# docker-compose.dev.yml - Development configuration with live reload
version: '3.8'

services:
  postgres:
    image: pgvector/pgvector:pg16
    ports:
      - "127.0.0.1:5432:5432"
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-posthub}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-posthub_dev}
      POSTGRES_DB: ${POSTGRES_DB:-posthub}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U posthub"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "127.0.0.1:6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

  api:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    ports:
      - "127.0.0.1:8000:8000"
    volumes:
      - ./backend:/app
      - /app/.venv  # Exclude venv
    environment:
      - DEBUG=True
      - POSTGRES_HOST=postgres
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    command: python manage.py runserver 0.0.0.0:8000

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    ports:
      - "127.0.0.1:4200:4200"
    volumes:
      - ./frontend:/app
      - /app/node_modules  # Exclude node_modules
    environment:
      - NODE_ENV=development
    depends_on:
      - api
    command: npm run start -- --host 0.0.0.0

volumes:
  postgres_data:
```

### 5.3: Update Package Description (RC-11)

**Time:** 1 minute
**Priority:** LOW (cosmetic)

```bash
# Update frontend/package.json description
sed -i '' 's/Angular 17+/Angular 19+/g' frontend/package.json
```

---

## Verification

Run this complete verification checklist after setup:

### Quick Verification Script

```bash
#!/bin/bash
# verify-setup.sh - Run from project root

echo "=== PostHubMore Setup Verification ==="
echo ""

# Check .env
echo -n "[1/7] Environment file: "
test -f .env && echo "✓ PASS" || echo "✗ FAIL - .env missing"

# Check Docker containers
echo -n "[2/7] PostgreSQL: "
docker exec posthub-postgres pg_isready -U posthub 2>/dev/null | grep -q "accepting" && echo "✓ PASS" || echo "✗ FAIL"

echo -n "[3/7] Redis: "
docker exec posthub-redis redis-cli ping 2>/dev/null | grep -q "PONG" && echo "✓ PASS" || echo "✗ FAIL"

# Check Python environment
echo -n "[4/7] Python venv: "
test -d backend/.venv && echo "✓ PASS" || echo "✗ FAIL"

# Check Django
echo -n "[5/7] Django check: "
cd backend && source .venv/bin/activate && python manage.py check 2>/dev/null | grep -q "no issues" && echo "✓ PASS" || echo "✗ FAIL"
cd ..

# Check node_modules
echo -n "[6/7] node_modules: "
test -d frontend/node_modules && echo "✓ PASS" || echo "✗ FAIL"

# Summary
echo ""
echo "=== Verification Complete ==="
```

### Manual Verification Checklist

| # | Check | Command | Expected |
|---|-------|---------|----------|
| 1 | .env exists | `test -f .env && echo OK` | OK |
| 2 | PostgreSQL running | `docker exec posthub-postgres pg_isready` | accepting connections |
| 3 | Redis running | `docker exec posthub-redis redis-cli ping` | PONG |
| 4 | Python venv exists | `test -d backend/.venv && echo OK` | OK |
| 5 | Django check passes | `cd backend && ./venv/bin/python manage.py check` | no issues |
| 6 | node_modules exists | `test -d frontend/node_modules && echo OK` | OK |
| 7 | Backend accessible | `curl http://localhost:8000/healthz/` | 200 OK |
| 8 | Frontend accessible | `curl http://localhost:4200` | 200 OK |

---

## Troubleshooting

### Common Issues and Solutions

#### Issue: "Connection refused" to PostgreSQL

**Symptoms:**

```
django.db.utils.OperationalError: could not connect to server: Connection refused
```

**Solution:**

```bash
# Check if container is running
docker ps | grep postgres

# If not running, start it
docker start posthub-postgres

# If container doesn't exist, create it (see Phase 2)

# Verify .env has correct host
grep POSTGRES_HOST .env  # Should be 'localhost' for local dev
```

#### Issue: "Connection refused" to Redis

**Symptoms:**

```
redis.exceptions.ConnectionError: Error -2 connecting to redis:6379
```

**Solution:**

```bash
# Check if container is running
docker ps | grep redis

# If not running, start it
docker start posthub-redis

# Verify .env has correct URL
grep REDIS_URL .env  # Should use 'localhost' not 'redis'
```

#### Issue: "ModuleNotFoundError: No module named 'django'"

**Symptoms:**

```
ModuleNotFoundError: No module named 'django'
```

**Solution:**

```bash
# Make sure you're in backend directory with venv activated
cd backend
source .venv/bin/activate

# If that fails, recreate the venv
rm -rf .venv
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements/development.txt
```

#### Issue: npm install fails

**Symptoms:**

```
npm ERR! ERESOLVE unable to resolve dependency tree
```

**Solution:**

```bash
# Clear npm cache and try again
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# If still failing, try with legacy peer deps
npm install --legacy-peer-deps
```

#### Issue: Port already in use

**Symptoms:**

```
Error: listen EADDRINUSE: address already in use :::4200
```

**Solution:**

```bash
# Find and kill process using the port
lsof -ti :4200 | xargs kill -9  # Frontend port
lsof -ti :8000 | xargs kill -9  # Backend port
lsof -ti :5432 | xargs kill -9  # PostgreSQL port
lsof -ti :6379 | xargs kill -9  # Redis port
```

#### Issue: Migrations fail

**Symptoms:**

```
django.db.utils.ProgrammingError: relation "X" does not exist
```

**Solution:**

```bash
# Reset and rerun migrations
cd backend
source .venv/bin/activate

# If database is fresh, just run migrations
python manage.py migrate

# If database has issues, recreate it
docker stop posthub-postgres
docker rm posthub-postgres
docker volume rm posthub_postgres_data

# Recreate container (see Phase 2) and run migrations again
```

---

## Development Workflow

After setup is complete, use this daily workflow:

### Starting Development

```bash
# 1. Start infrastructure (if not running)
docker start posthub-postgres posthub-redis

# 2. Start backend (Terminal 1)
cd backend
source .venv/bin/activate
python manage.py runserver

# 3. Start frontend (Terminal 2)
cd frontend
npm run start

# 4. Optional: Start Celery worker (Terminal 3)
cd backend
source .venv/bin/activate
celery -A config worker -l info
```

### Stopping Development

```bash
# Stop servers: Ctrl+C in each terminal

# Optional: Stop infrastructure
docker stop posthub-postgres posthub-redis
```

### URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:4200 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/api/docs/ |
| Admin Panel | http://localhost:8000/admin/ |
| Health Check | http://localhost:8000/healthz/ |

---

## Summary of Fixes Applied

| ID | Issue | Status | Time |
|----|-------|--------|------|
| RC-01 | Missing .env file | Fixed in Phase 1 | 2 min |
| RC-02 | Python 3.12 not installed | Prerequisites | 5 min |
| RC-03 | No Python virtual environment | Fixed in Phase 3 | 1 min |
| RC-04 | Python dependencies not installed | Fixed in Phase 3 | 5 min |
| RC-05 | node_modules missing | Fixed in Phase 4 | 3 min |
| RC-06 | PostgreSQL not running | Fixed in Phase 2 | 5 min |
| RC-07 | Redis not running | Fixed in Phase 2 | 2 min |
| RC-08 | Docker hostnames in defaults | Fixed in Phase 1 | 2 min |
| RC-09 | Angular CLI version mismatch | Phase 5 (optional) | 2 min |
| RC-10 | No docker-compose.dev.yml | Phase 5 (optional) | 30 min |
| RC-11 | Package description outdated | Phase 5 (optional) | 1 min |

**Total Time (Critical Fixes):** ~25 minutes
**Total Time (All Fixes):** ~60 minutes

---

*Fix recommendations document generated by auto-claude*
*Report date: January 2026*
