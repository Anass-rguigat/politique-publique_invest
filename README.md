# Investissement + Politique Publique

Local microservices stack for two platforms:

- **Politiques publiques (PP / MICEPP)** — observatory, CNCPP workflow, IMS, public portal  
- **Investissement (Invest Morocco)** — catalog, CMS, simulator, admin, RAG chatbot  

Works on **Windows** and **Linux**.

---

## Accounts (save these)

| App | URL | Username | Password |
|-----|-----|----------|----------|
| **Politique publique** (IMS) | http://localhost:5173 → Connexion | `pp-admin` | `PpAdmin!2026xx` |
| **Investissement** (admin) | http://localhost:5174/admin/login | `admin` | `Password123!` |
| Keycloak console | http://localhost:8081/admin | `admin` | `admin` |

Data (MySQL dumps under `databases/`) loads automatically on first Docker MySQL volume (or via native import).  
Portal logins are created automatically by `run.py` (via `scripts/seed_keycloak_users.py` — **keep that file**; do not delete it).

---

## Choose how you work

| Method | What you run | Docker? |
|--------|--------------|---------|
| **1 — Scripts** | `python setup.py` then `python run.py` | **A)** with Docker (recommended) · **B)** without Docker |
| **2 — Manual** | compose / Maven / npm yourself | **A)** with Docker · **B)** without Docker |

Root wrappers: `setup.py` and `run.py` call `scripts/setup.py` and `scripts/run.py`.

---

## 0) Clone (always first)

```bash
git clone https://github.com/Anass-rguigat/investissement-politique-publique.git
cd investissement-politique-publique
```

---

# Method 1 — Scripts (`setup.py` + `run.py`)

## 1.A — With Docker (recommended — full stack in containers)

After you wipe the laptop / containers later, this is the path to restore everything:

```bash
git clone …
cd investissement-politique-publique
python setup.py          # or: python3 setup.py
python run.py            # or: python3 run.py
```

### Prerequisites

| Tool | Why | Install |
|------|-----|---------|
| **Docker Desktop** (Windows/Mac) or **Docker Engine** (Linux) | Runs MySQL, Redis, Keycloak, Kafka, Java, frontends, RAG | https://www.docker.com/products/docker-desktop/ · Linux Engine: https://docs.docker.com/engine/install/ |
| **Python 3.11+** | Only to run `setup.py` / `run.py` | https://www.python.org/downloads/ (Windows: tick “Add python.exe to PATH”) |

**Not needed on the host:** Java, Maven, Node (built inside Docker images).

Also need: several GB free on the Docker data drive (usually `C:`). A full disk breaks builds.

### Setup (once after clone)

**Windows (PowerShell)**

```powershell
python setup.py
```

**Linux**

```bash
python3 setup.py
```

Equivalent: `python setup.py --docker`.

What it does: waits for Docker → downloads the GGUF model if missing → phased `docker compose build` (Maven + npm **inside** images).

Expect: `SETUP COMPLETE (Docker mode)`.

### Run (every time)

```powershell
python run.py
```

```bash
python3 run.py
```

What it does: `docker compose up -d` → waits for gateway/frontends/Keycloak → **seeds** `pp-admin` and invest `admin` → smoke checks.

MySQL dumps under `databases/` import automatically on the **first** empty Docker volume.  
Host ports: MySQL **3307**, Redis **6380** (containers still use `mysql:3306` / `redis:6379`).

### Stop

```powershell
python run.py --stop
```

```bash
python3 run.py --stop
```

Same as `docker compose down` (volumes kept). Wipe data and re-import dumps next start:

```bash
docker compose down -v
python run.py
```

### Open the apps

See [Open the apps](#open-the-apps) below. Logs: `docker compose logs -f`

---

## 1.B — Without Docker (native on the host)

Local Java / Node / Python. MySQL + Redis on the machine. Keycloak + Kafka under `tools/` (downloaded by setup if missing).  
Docker is **optional** and only used for llama.cpp chat answers.

### Prerequisites (install exactly)

| # | Tool | Version | Download / install | Check |
|---|------|---------|--------------------|--------|
| 1 | **Git** | any | https://git-scm.com/downloads | `git --version` |
| 2 | **Python** | **3.11+** | https://www.python.org/downloads/ | `python --version` / `python3 --version` |
| 3 | **Java** | **21** | https://adoptium.net/temurin/releases/?version=21 | `java -version` |
| 4 | **Maven** | **3.9+** | https://maven.apache.org/download.cgi → extract → add `bin` to PATH | `mvn -v` |
| 5 | **Node.js** | **18+** (LTS) | https://nodejs.org/ | `node -v` · `npm -v` |
| 6 | **MySQL 8** or **XAMPP** | 8.x | MySQL: https://dev.mysql.com/downloads/mysql/ · XAMPP: https://www.apachefriends.org/ | port **3306**, user **root**, **empty password** |
| 7 | **Redis** | recent | Linux: `sudo apt install redis-server` · Windows: Memurai / Redis for Windows / WSL · https://redis.io/docs/latest/operate/oss_and_stack/install/install-redis/ | `redis-cli ping` → `PONG` |
| 8 | **Docker** (optional) | recent | https://www.docker.com/products/docker-desktop/ | only for llama.cpp chat answers |

Start **MySQL** and **Redis** before setup/run.

### Setup (once)

```powershell
python setup.py --native
```

```bash
python3 setup.py --native
```

What it does: checks tools → downloads Keycloak/Kafka into `tools/` → imports `databases/*.sql` if schemas missing → `mvn package` → `npm install` → RAG venv + model.

Force re-import of all SQL dumps:

```bash
python setup.py --native --force-db-import
```

### Run / stop

```powershell
python run.py --native
python run.py --native --stop
```

```bash
python3 run.py --native
python3 run.py --native --stop
```

`run.py` seeds Keycloak portal accounts the same way as Docker mode.

---

# Method 2 — Manual (no Python scripts)

Same end result as Method 1, step by step.

## 2.A — With Docker (manual)

### Install

1. Docker Desktop / Engine — https://www.docker.com/products/docker-desktop/  
2. (Optional) Python 3.11+ — only if you use `scripts/seed_keycloak_users.py` after start; otherwise create users in Keycloak UI.

Stop local apps that use ports `8080`, `8081`, `5173`, `5174`, `9092`, …  
Host MySQL/Redis may stay up — Compose publishes MySQL **3307** and Redis **6380**.

> No host Java / Maven / Node: images build JARs and frontends inside Docker.

### Clone

```bash
git clone https://github.com/Anass-rguigat/investissement-politique-publique.git
cd investissement-politique-publique
```

### LLM model (required for chat answers)

Place the file at:

`investissement/invest-rag-assistant/models/Llama-3.2-3B-Instruct-Q4_K_M.gguf`

Download:

https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF/resolve/main/Llama-3.2-3B-Instruct-Q4_K_M.gguf

```bash
mkdir -p investissement/invest-rag-assistant/models
# download the GGUF into that folder (browser, curl, or wget)
cp investissement/invest-rag-assistant/.env.example investissement/invest-rag-assistant/.env
```

### Build and start

```bash
docker compose build
docker compose up -d
```

First empty MySQL volume imports every `databases/*.sql`. MySQL inside Docker: **root / root**.

### Seed portal accounts (required for PP + Invest login)

```bash
python scripts/seed_keycloak_users.py
# or: python3 scripts/seed_keycloak_users.py
```

Wait until Keycloak answers on http://localhost:8081 first.

### Check / stop

```bash
docker compose ps
curl http://localhost:8080/actuator/health
# browser: http://localhost:5173  and  http://localhost:5174

docker compose down
# wipe data: docker compose down -v && docker compose up -d && python scripts/seed_keycloak_users.py
```

---

## 2.B — Without Docker (manual native)

### Install tools (download → install → PATH)

| # | Tool | Where to get it | After install |
|---|------|-----------------|---------------|
| 1 | Java 21 | https://adoptium.net/temurin/releases/?version=21 | `java -version` |
| 2 | Maven 3.9+ | https://maven.apache.org/download.cgi | `mvn -v` |
| 3 | Node.js 18+ LTS | https://nodejs.org/ | `node -v` |
| 4 | Python 3.11+ | https://www.python.org/downloads/ | `python --version` |
| 5 | MySQL 8 or XAMPP | https://dev.mysql.com/downloads/mysql/ or https://www.apachefriends.org/ | `:3306`, **root / empty password** |
| 6 | Redis | https://redis.io/docs/latest/operate/oss_and_stack/install/install-redis/ · Linux: `sudo apt install redis-server` | `redis-cli ping` → `PONG` |
| 7 | Git | https://git-scm.com/ | `git --version` |
| 8 | Docker (optional) | https://www.docker.com/products/docker-desktop/ | llama.cpp chat only |

Start MySQL (**root / empty password**) and Redis.

### Clone

```bash
git clone https://github.com/Anass-rguigat/investissement-politique-publique.git
cd investissement-politique-publique
```

### Keycloak + Kafka under `tools/`

- Keycloak **26.7.1** → `tools/keycloak-26.7.1/`  
  https://github.com/keycloak/keycloak/releases/download/26.7.1/keycloak-26.7.1.zip  
- Kafka **4.3.1** → `tools/kafka_2.13-4.3.1/`  
  https://archive.apache.org/dist/kafka/4.3.1/kafka_2.13-4.3.1.tgz  

**Windows short paths (recommended):**

```cmd
mklink /J C:\keycloak "%CD%\tools\keycloak-26.7.1"
mklink /J C:\kafka "%CD%\tools\kafka_2.13-4.3.1"
```

Import realms from `infra/keycloak/realms/` into Keycloak if the realms are empty (or start Keycloak with the project import path used by the scripts).

### Import databases

SQL files: [`databases/`](./databases/).

| File | Schema |
|------|--------|
| `pp_admin_db.sql` | `pp_admin_db` |
| `pp_cncpp_db.sql` | `pp_cncpp_db` |
| `pp_cms_db.sql` | `pp_cms_db` |
| `pp_notification_db.sql` | `pp_notification_db` |
| `audit_db.sql` | `audit_db` |
| `invest_cms_db.sql` | `invest_cms_db` |
| `invest_catalog_db.sql` | `invest_catalog_db` |
| `invest_simulator_db.sql` | `invest_simulator_db` |

**Windows (XAMPP)**

```powershell
cd databases
$mysql = "C:\xampp\mysql\bin\mysql.exe"
foreach ($f in @(
  "pp_admin_db.sql","pp_cncpp_db.sql","pp_cms_db.sql","pp_notification_db.sql",
  "audit_db.sql","invest_cms_db.sql","invest_catalog_db.sql","invest_simulator_db.sql"
)) {
  Write-Host "Importing $f ..."
  Get-Content -Raw -Encoding UTF8 $f | & $mysql -uroot --default-character-set=utf8mb4
}
cd ..
```

**Linux**

```bash
cd databases
for f in pp_admin_db.sql pp_cncpp_db.sql pp_cms_db.sql pp_notification_db.sql \
         audit_db.sql invest_cms_db.sql invest_catalog_db.sql invest_simulator_db.sql; do
  echo "Importing $f ..."
  mysql -uroot --default-character-set=utf8mb4 < "$f"
done
cd ..
```

More: [`databases/README.md`](./databases/README.md).

### Build backends + frontends

```bash
mvn -DskipTests package
cd frontends/fe-pp && npm install && cd ../..
cd frontends/fe-invest && npm install && cd ../..
```

### RAG assistant

```bash
cd investissement/invest-rag-assistant
# Download GGUF into models/Llama-3.2-3B-Instruct-Q4_K_M.gguf (URL in §2.A)
cp .env.example .env

# Windows (long paths): prefer C:\rag-venv
python -m venv C:\rag-venv
C:\rag-venv\Scripts\pip install --upgrade pip
C:\rag-venv\Scripts\pip install --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt
C:\rag-venv\Scripts\python migration.py

# Linux:
# python3 -m venv .venv && source .venv/bin/activate
# pip install --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt
# python migration.py

cd ../..
```

Optional LLM:

```bash
cd investissement/invest-rag-assistant
docker compose -f docker-compose.llama.yml up -d
cd ../..
```

### Start services (order)

1. MySQL `:3306` + Redis `:6379`  
2. Keycloak `:8081` — `tools/keycloak-26.7.1` (`kc.sh` / `kc.bat start-dev --http-port=8081`) — console `admin` / `admin`  
3. Kafka `:9092`  
4. Eureka `:8761` → Config `:8888` → domain JARs → BFFs → API Gateway `:8080`  
5. Frontends: `npm run dev` in `frontends/fe-pp` (`:5173`) and `frontends/fe-invest` (`:5174`)  
6. RAG: Python `run.py` in `investissement/invest-rag-assistant` (`:8100`)  
7. Seed logins: `python scripts/seed_keycloak_users.py`

Easiest after a one-time manual prepare: create `scripts/.setup-complete` with content `setup-ok` + `mode=native`, then `python run.py --native`.

---

## Open the apps

| App | URL | Login |
|-----|-----|--------|
| PP site + IMS | http://localhost:5173 | Connexion → `pp-admin` / `PpAdmin!2026xx` |
| Invest site | http://localhost:5174 | Public catalog + chatbot |
| Invest admin | http://localhost:5174/admin/login | `admin` / `Password123!` |
| RAG documents | http://localhost:5174/admin/rag-documents | invest admin |
| Keycloak | http://localhost:8081/admin | `admin` / `admin` |
| API Gateway | http://localhost:8080 | — |
| Eureka | http://localhost:8761 | — |
| RAG health | http://localhost:8100/health | — |
| llama.cpp | http://localhost:8101/health | — |

---

## Later: wipe laptop / containers, then restore

```bash
# optional cleanup on this machine
docker compose down -v
# remove the project folder

# on any machine later
git clone https://github.com/Anass-rguigat/investissement-politique-publique.git
cd investissement-politique-publique
python setup.py      # builds images + downloads model
python run.py        # starts stack + imports data + creates accounts
```

Then open http://localhost:5173 and http://localhost:5174 with the accounts at the top of this README.

---

## Quick cheat sheet

| Goal | Command |
|------|---------|
| Clone | `git clone https://github.com/Anass-rguigat/investissement-politique-publique.git` |
| Setup Docker | `python setup.py` |
| Run Docker | `python run.py` |
| Stop Docker | `python run.py --stop` |
| Setup native | `python setup.py --native` |
| Run native | `python run.py --native` |
| Stop native | `python run.py --native --stop` |
| Manual Docker | `docker compose build` → `up -d` → `python scripts/seed_keycloak_users.py` |
| Force DB re-import (native) | `python setup.py --native --force-db-import` |

---

## Architecture (short)

```
Browser
  → Gateway :8080  (/pp/**  /invest/**  /audit/**  /rag/**)
  → BFF (Keycloak + Redis session cookie)
  → Microservices + invest-rag-assistant :8100
  → MySQL / Chroma / llama.cpp :8101
```

| Service | Port |
|---------|------|
| Keycloak | 8081 |
| API Gateway | 8080 |
| pp-bff / investment-bff | 8082 / 8083 |
| invest-catalog / cms / simulator | 8091 / 8092 / 8093 |
| pp-admin / cncpp / pp-cms / notification | 8094 / 8095 / 8096 / 8097 |
| audit-logging | 8098 |
| invest-rag-assistant | 8100 |
| llama.cpp | 8101 |
| Eureka / Config | 8761 / 8888 |
| fe-pp / fe-invest | 5173 / 5174 |
| MySQL / Redis / Kafka | 3306* / 6379* / 9092 |

\* Native host ports. In Docker Compose, MySQL is published as **3307** and Redis as **6380** on the host.

More: [`tools/README.md`](./tools/README.md) · [`databases/README.md`](./databases/README.md)

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Setup was not completed` | Run `python setup.py` (or `--native`) first |
| Port 8081 / 9092 / 8080 busy (Docker) | `python run.py --stop`, then `python run.py` |
| Local MySQL stays on 3306 | Docker MySQL is on host **3307** |
| Docker Desktop stuck | Windows: end `docker-mcp.exe` / `docker-offload.exe` → restart Docker |
| Docker I/O / daemon dies while building | Free disk space → restart Docker → `docker system prune -af` → `python setup.py` |
| MySQL / Redis errors (native) | Start MySQL + Redis before setup/run |
| Missing JAR | Native: `mvn -DskipTests package` or re-run setup. Docker: `python setup.py` |
| Databases empty | Native: `--force-db-import`. Docker: `docker compose down -v` then `python run.py` |
| Login fails after fresh Docker | Wait for Keycloak, then `python scripts/seed_keycloak_users.py` (or re-run `python run.py`) |
| Chat never answers | Wait for http://localhost:8101/health ; ensure GGUF exists |
| MySQL access denied (native) | root with **empty** password; or set `MYSQL_ROOT_PASSWORD` / `MYSQL_EXE` |
| GGUF missing | Download into `investissement/invest-rag-assistant/models/` |

---

## Stack

Java 21 · Spring Boot 3 · Spring Cloud Gateway · Eureka · Keycloak · Redis · MySQL · Kafka · React · FastAPI RAG · llama.cpp · Docker Compose

OAuth clients: **BFF only**. Tokens stay in HttpOnly session cookies (`PP_SESSION` / `INVEST_SESSION`).
