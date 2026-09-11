# Investissement + Politique Publique

Local microservices stack for two platforms:

- **Politiques publiques (PP / MICEPP)** — observatory, CNCPP workflow, IMS, public portal  
- **Investissement (Invest Morocco)** — catalog, CMS, simulator, admin, RAG chatbot  

Works on **Windows** and **Linux**.

---

## Choose how you work

| # | Method | Docker? | Best when… |
|---|--------|---------|------------|
| **1** | Scripts (`scripts/setup.py` + `scripts/run.py`) | **Yes** — full stack | You have Docker Desktop and want one command |
| **2** | Scripts (`scripts/setup.py` + `scripts/run.py`) | **No** — native | You already use XAMPP / local MySQL + Redis |
| **3** | Manual steps | **Yes** — full stack | You want to see every Docker / Maven / compose command |
| **4** | Manual steps | **No** — native | You want full control without the Python scripts |

Only two files live under `scripts/`: **`setup.py`** and **`run.py`**.

---

## 0) Clone the project (always first)

```bash
git clone https://github.com/Anass-rguigat/investissement-politique-publique.git
cd investissement-politique-publique
```

Windows (PowerShell) and Linux use the same `git` commands.

---

# Method 1 — Scripts + Docker (full stack)

Everything runs in containers: MySQL, Redis, Keycloak, Kafka, Java services, frontends, RAG, llama.cpp.

### 1.1 Prerequisites

- Docker Desktop (Windows/Mac) or Docker Engine (Linux) — **daemon running**  
- Java 21 + Maven 3.9+ (to build JARs before images)  
- Python 3.11+  
- **Several GB free** on the Docker data drive (usually `C:`). A full disk causes Docker I/O errors and Desktop hangs.

> Docker publishes MySQL on host port **3307** and Redis on **6380** so they do not clash with a local MySQL/Redis on `3306`/`6379`. Inside the Compose network services still use `mysql:3306` and `redis:6379`.  
> `run.py --docker` frees conflicting app ports (8080, 8081, 5173, …) automatically and waits for the Docker daemon.  
> On Windows, scripts also stop lingering `docker-mcp.exe` / `docker-offload.exe` that can block Docker Desktop startup.

### 1.2 Setup (once after clone)

**Windows**

```powershell
python scripts\setup.py --docker
```

**Linux**

```bash
python3 scripts/setup.py --docker
```

What it does: waits for Docker → downloads the GGUF model if missing → `mvn -DskipTests package` → **phased** `docker compose build` (safer for Docker Desktop RAM/disk).

When finished you should see: `SETUP COMPLETE (Docker mode)` and **NEED NOW: run…**

### 1.3 Run

```powershell
python scripts\run.py --docker
```

```bash
python3 scripts/run.py --docker
```

On **first** start, MySQL creates an empty volume and imports all `databases/*.sql` automatically.

### 1.4 Stop

```powershell
python scripts\run.py --docker --stop
```

```bash
python3 scripts/run.py --docker --stop
# same as: docker compose down
```

### 1.5 Open the apps

See [Open the apps](#open-the-apps) below. Logs: `docker compose logs -f`

---

# Method 2 — Scripts without Docker (native)

Local Java / Node / Python. MySQL + Redis on the machine. Keycloak + Kafka from `tools/` (downloaded if missing).  
Docker is **optional** and only used for llama.cpp chat answers.

### 2.1 Prerequisites

| Tool | Version | Check |
|------|---------|--------|
| Java | 21 | `java -version` |
| Maven | 3.9+ | `mvn -v` |
| Node.js | 18+ | `node -v` |
| Python | 3.11+ | `python --version` / `python3 --version` |
| MySQL | 8.x or XAMPP | port `3306`, **root with EMPTY password** |
| Redis | recent | `redis-cli ping` → `PONG` |
| Docker | optional | only for llama.cpp chat |
| Git | any | `git --version` |

Start **MySQL** (XAMPP: root / empty password) and **Redis** before setup/run.

### 2.2 Setup (once after clone)

**Windows**

```powershell
python scripts\setup.py
```

**Linux**

```bash
python3 scripts/setup.py
```

What it does: checks tools → downloads Keycloak/Kafka if missing → **imports databases** (MySQL `root` / empty password) only if missing/empty → Maven → npm → RAG venv + model.

When finished: `SETUP COMPLETE (native mode)` and **NEED NOW: run…**

Force re-import of all SQL dumps:

```bash
python scripts/setup.py --force-db-import
```

### 2.3 Run (every day)

```powershell
python scripts\run.py
python scripts\run.py --stop
```

```bash
python3 scripts/run.py
python3 scripts/run.py --stop
```

`run.py` again imports any **missing** database before starting services.

---

# Method 3 — Manual steps + Docker (full stack)

Same result as Method 1, without calling `setup.py` / `run.py`.

### 3.1 Install tools

1. Docker Desktop / Engine — https://www.docker.com/products/docker-desktop/  
2. Java 21 — https://adoptium.net/  
3. Maven 3.9+ — https://maven.apache.org/download.cgi  
4. Python 3.11+ — https://www.python.org/downloads/ (needed only if you download the model with a script; you can also download the GGUF in a browser)

Stop local Keycloak/Kafka/apps if they use the same ports (`8081`, `9092`, `8080`, `5173`, …).  
MySQL/Redis on the host may stay up — Docker maps them to **3307** / **6380** on the host.

### 3.2 Clone

```bash
git clone https://github.com/Anass-rguigat/investissement-politique-publique.git
cd investissement-politique-publique
```

### 3.3 Download the LLM model (if missing)

Place this file:

`investissement/invest-rag-assistant/models/Llama-3.2-3B-Instruct-Q4_K_M.gguf`

Download URL:

https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF/resolve/main/Llama-3.2-3B-Instruct-Q4_K_M.gguf

Optional:

```bash
# from project root
mkdir -p investissement/invest-rag-assistant/models
# then download the GGUF into that folder (browser or curl/wget)
```

Copy env file:

```bash
cp investissement/invest-rag-assistant/.env.example investissement/invest-rag-assistant/.env
# Windows: copy investissement\invest-rag-assistant\.env.example investissement\invest-rag-assistant\.env
```

### 3.4 Build backend JARs

```bash
mvn -DskipTests package
```

### 3.5 Build and start Docker

```bash
docker compose build
docker compose up -d
```

Databases: on the **first** empty MySQL volume, Compose mounts `databases/` into `/docker-entrypoint-initdb.d` and imports every `*.sql`.  
MySQL login inside Docker: **root / root**.

### 3.6 Check

```bash
docker compose ps
curl http://localhost:8080/actuator/health
curl http://localhost:8100/health
# browser: http://localhost:5173  and  http://localhost:5174
```

### 3.7 Stop

```bash
docker compose down
```

To wipe MySQL data and re-import dumps next time:

```bash
docker compose down -v
docker compose up -d
```

---

# Method 4 — Manual steps without Docker (native)

Same result as Method 2, without calling the Python scripts.

### 4.1 Install tools (download → install → PATH)

| # | Tool | Where to get it | After install |
|---|------|-----------------|---------------|
| 1 | Java 21 | https://adoptium.net/ | `java -version` |
| 2 | Maven 3.9+ | https://maven.apache.org/download.cgi → extract → add `bin` to PATH | `mvn -v` |
| 3 | Node.js 18+ | https://nodejs.org/ (LTS) | `node -v` |
| 4 | Python 3.11+ | https://www.python.org/downloads/ (Windows: tick “Add to PATH”) | `python --version` |
| 5 | MySQL 8 or XAMPP | https://dev.mysql.com/downloads/mysql/ or https://www.apachefriends.org/ | port `3306`, **root / empty password** |
| 6 | Redis | Windows: Memurai / Redis for Windows / WSL · Linux: `sudo apt install redis-server` | `redis-cli ping` → `PONG` |
| 7 | Git | https://git-scm.com/ | `git --version` |
| 8 | Docker (optional) | https://www.docker.com/products/docker-desktop/ | only for llama.cpp chat |

Start MySQL (**root with empty password**) and Redis.

### 4.2 Clone

```bash
git clone https://github.com/Anass-rguigat/investissement-politique-publique.git
cd investissement-politique-publique
```

### 4.3 Keycloak + Kafka under `tools/`

If folders are incomplete, download and extract:

- Keycloak **26.7.1** ZIP → extract to `tools/keycloak-26.7.1/`  
  https://github.com/keycloak/keycloak/releases  
- Kafka **4.3.1** → extract to `tools/kafka_2.13-4.3.1/`  
  https://kafka.apache.org/downloads  

**Windows short paths (recommended):**

```cmd
mklink /J C:\keycloak "%CD%\tools\keycloak-26.7.1"
mklink /J C:\kafka "%CD%\tools\kafka_2.13-4.3.1"
```

### 4.4 Import databases (if they do not exist yet)

SQL files are in [`databases/`](./databases/). Each file creates its schema.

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

Verify:

```bash
mysql -uroot -e "SHOW DATABASES LIKE '%_db';"
```

More detail: [`databases/README.md`](./databases/README.md).

### 4.5 Build backends + frontends

```bash
mvn -DskipTests package
cd frontends/fe-pp && npm install && cd ../..
cd frontends/fe-invest && npm install && cd ../..
```

### 4.6 RAG assistant (venv + model)

```bash
cd investissement/invest-rag-assistant
# Download GGUF into models/Llama-3.2-3B-Instruct-Q4_K_M.gguf (see URL in Method 3.3)
cp .env.example .env

# Windows (long paths): prefer C:\rag-venv
python -m venv C:\rag-venv
C:\rag-venv\Scripts\pip install --upgrade pip
C:\rag-venv\Scripts\pip install --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt
C:\rag-venv\Scripts\python migration.py

# Linux:
# python3 -m venv .venv
# source .venv/bin/activate
# pip install --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt
# python migration.py

cd ../..
```

Optional LLM (chat answers):

```bash
cd investissement/invest-rag-assistant
docker compose -f docker-compose.llama.yml up -d
cd ../..
```

### 4.7 Start services (order)

1. MySQL `:3306` + Redis `:6379` (already up)  
2. Keycloak `:8081` — from `tools/keycloak-26.7.1` (or `C:\keycloak`):  
   `kc.bat start-dev --http-port=8081` / `./kc.sh start-dev --http-port=8081`  
   (admin / admin). Realms: import from `infra/keycloak/realms/` if empty.  
3. Kafka `:9092` — format storage once, then `kafka-server-start` with `log.dirs` pointing to `C:\kafka-data` or `~/kafka-data-pfe`  
4. Eureka JAR `:8761` → Config JAR `:8888` → domain JARs → BFFs → API Gateway `:8080`  
5. Frontends: `npm run dev` in `frontends/fe-pp` (`:5173`) and `frontends/fe-invest` (`:5174`)  
6. RAG: `python run.py` in `investissement/invest-rag-assistant` (`:8100`)

Easiest equivalent: after doing steps 4.1–4.6 once, you can still use:

```bash
# create the setup marker if you stayed fully manual:
echo setup-ok> scripts\.setup-complete
python scripts/run.py
```

Or keep starting each process yourself as above.

---

## Open the apps

| App | URL | Login |
|-----|-----|--------|
| PP site + IMS | http://localhost:5173 | Connexion → `pp-admin` / `PpAdmin!2026xx` |
| Invest site | http://localhost:5174 | Public catalog + chatbot |
| Invest admin | http://localhost:5174/admin/login | `admin` / `Password123!` |
| RAG documents | http://localhost:5174/admin/rag-documents | admin login |
| Keycloak | http://localhost:8081/admin | `admin` / `admin` |
| API Gateway | http://localhost:8080 | — |
| Eureka | http://localhost:8761 | — |
| RAG health | http://localhost:8100/health | — |
| llama.cpp | http://localhost:8101/health | — |

---

## Quick command cheat sheet

| Goal | Command |
|------|---------|
| Clone | `git clone https://github.com/Anass-rguigat/investissement-politique-publique.git` |
| Setup Docker (scripts) | `python scripts/setup.py --docker` |
| Run Docker (scripts) | `python scripts/run.py --docker` |
| Stop Docker (scripts) | `python scripts/run.py --docker --stop` |
| Setup native (scripts) | `python scripts/setup.py` |
| Run native (scripts) | `python scripts/run.py` |
| Stop native (scripts) | `python scripts/run.py --stop` |
| Manual Docker up | `mvn -DskipTests package` → `docker compose build` → `docker compose up -d` |
| Manual Docker down | `docker compose down` |
| Force DB re-import (native) | `python scripts/setup.py --force-db-import` |

---

## Architecture (short)

```
Browser
  → Gateway :8080  (/pp/**  /invest/**  /audit/**  /rag/**)
  → BFF (Keycloak + Redis SESSION cookie)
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
| `Setup was not completed` | Run Method 1 or 2 setup first |
| Port 8081 / 9092 / 8080 busy (Docker) | Scripts free them automatically; or `python scripts/run.py --stop` |
| Local MySQL stays on 3306 | Docker MySQL is on host **3307** (container still `mysql:3306`) |
| Docker Desktop stuck / “Lingering processes” | Scripts kill `docker-mcp.exe` / `docker-offload.exe` before waiting. Or: Task Manager → End those tasks → restart Docker Desktop |
| Docker I/O errors / daemon dies while building | **Free disk space on the system drive** (need several GB free). Then: restart Docker Desktop → `docker system prune -af` → re-run setup |
| MySQL / Redis errors (native) | Start MySQL + Redis before setup/run |
| Missing JAR | `mvn -DskipTests package` or re-run setup |
| Databases empty | Method 2 `--force-db-import` or Method 3 `docker compose down -v` then up |
| Chat never answers | Wait for `http://localhost:8101/health` or use full Docker |
| MySQL access denied (native) | Use root with **empty** password (XAMPP); or set `MYSQL_ROOT_PASSWORD` / `MYSQL_EXE` |
| GGUF missing | Download into `investissement/invest-rag-assistant/models/` |

---

## Stack

Java 21 · Spring Boot 3 · Spring Cloud Gateway · Eureka · Keycloak · Redis · MySQL · Kafka · React · FastAPI RAG · llama.cpp · Docker Compose

OAuth clients: **BFF only**. Tokens stay in HttpOnly `SESSION` cookies.
