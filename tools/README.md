# tools/

Bundled local binaries for **native** development (Keycloak and Kafka).  
In **Docker full-stack** mode these folders are not required — Compose uses official images.

| Folder | Version | Role |
|--------|---------|------|
| `keycloak-26.7.1/` | 26.7.1 | Identity Provider (`PP-REALM`, `INVESTMENT-REALM`) — native only |
| `kafka_2.13-4.3.1/` | 4.3.1 | Apache Kafka (KRaft) — native only |

Realm JSON for Docker Keycloak: [`infra/keycloak/realms/`](../infra/keycloak/realms/).  
Themes: [`infra/keycloak/themes/`](../infra/keycloak/themes/).

## Four client paths (see root README)

| Method | Docker? | Entry |
|--------|---------|--------|
| **1 — Scripts** | Yes | `python scripts/setup.py --docker` → `python scripts/run.py --docker` |
| **2 — Scripts** | No | `python scripts/setup.py` → `python scripts/run.py` |
| **3 — Manual** | Yes | `mvn -DskipTests package` → `docker compose build` → `docker compose up -d` |
| **4 — Manual** | No | Install tools → import `databases/` → Maven/npm → start services yourself |

Full step-by-step: [`README.md`](../README.md).

## Windows short paths (native Kafka)

```cmd
mklink /J C:\keycloak "%CD%\tools\keycloak-26.7.1"
mklink /J C:\kafka "%CD%\tools\kafka_2.13-4.3.1"
```

Kafka data (native): Windows `C:\kafka-data` · Linux `~/kafka-data-pfe`

## Databases

- Native: MySQL **root / empty password**; scripts import dumps only if schema missing/empty  
- Docker: first empty MySQL volume auto-loads `databases/*.sql` (user **root / root**)  
- Manual: [`databases/README.md`](../databases/README.md)

## RAG

| Item | Location |
|------|----------|
| API | `investissement/invest-rag-assistant/` |
| LLM | Compose `llama-server` or native `docker-compose.llama.yml` → `:8101` |
| Model | `investissement/invest-rag-assistant/models/` (setup downloads if missing) |
