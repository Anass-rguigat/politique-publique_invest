# databases/

Ready-to-import MySQL dumps for the client handoff.

## Included databases

| File | Platform | Content after cleanup |
|------|----------|------------------------|
| `pp_admin_db.sql` | PP | Empty métier data; roles + department **MICEPP** + user **pp-admin** (role ADMIN) |
| `pp_cncpp_db.sql` | PP | Same IAM seed; empty workflow |
| `pp_cms_db.sql` | PP | Same IAM seed; empty observatoire / CMS |
| `pp_notification_db.sql` | PP | Same IAM seed; empty notifications |
| `audit_db.sql` | Shared | Empty audit events |
| `invest_cms_db.sql` | Invest | Full CMS data; only user **admin** |
| `invest_catalog_db.sql` | Invest | Full catalog data (untouched) |
| `invest_simulator_db.sql` | Invest | Full simulator / parcours data (untouched) |

Each dump contains `CREATE DATABASE IF NOT EXISTS` + `USE …` + tables/data.

---

## How import works in this project

| Path | Behavior |
|------|----------|
| `python scripts/setup.py` | Imports a dump **only if** the schema is missing or has **zero tables** |
| `python scripts/run.py` | Same check again before starting the native stack |
| `python scripts/setup.py --force-db-import` | Re-imports **all** dumps (overwrites / reloads) |
| `python scripts/setup.py --docker` + first `run.py --docker` | MySQL container loads every `*.sql` from this folder into a **new** volume automatically |

Docker MySQL credentials: **root / root** (host port **3307**)  
Native MySQL (required for this project): **root** with an **empty** password (XAMPP default).  
Optional override only: `MYSQL_ROOT_PASSWORD` / `MYSQL_EXE`.

---

## Manual import (step by step)

### Windows (XAMPP)

1. Start **XAMPP** → start **MySQL**.  
2. Open PowerShell in the project root.  
3. Run:

```powershell
cd databases
$mysql = "C:\xampp\mysql\bin\mysql.exe"   # adjust path if needed
# optional: $env:MYSQL_EXE = $mysql

foreach ($f in @(
  "pp_admin_db.sql",
  "pp_cncpp_db.sql",
  "pp_cms_db.sql",
  "pp_notification_db.sql",
  "audit_db.sql",
  "invest_cms_db.sql",
  "invest_catalog_db.sql",
  "invest_simulator_db.sql"
)) {
  Write-Host "Importing $f ..."
  Get-Content -Raw -Encoding UTF8 $f | & $mysql -uroot --default-character-set=utf8mb4
}
cd ..
```

One file:

```powershell
& $mysql -uroot --default-character-set=utf8mb4 -e "SOURCE C:/full/path/to/databases/pp_admin_db.sql"
```

### Linux

1. Start MySQL: `sudo systemctl start mysql` (or `mariadb`).  
2. From project root:

```bash
cd databases
for f in pp_admin_db.sql pp_cncpp_db.sql pp_cms_db.sql pp_notification_db.sql \
         audit_db.sql invest_cms_db.sql invest_catalog_db.sql invest_simulator_db.sql; do
  echo "Importing $f ..."
  mysql -uroot --default-character-set=utf8mb4 < "$f"
done
cd ..
```

### Verify

```bash
mysql -uroot -e "SHOW DATABASES LIKE '%_db';"
```

You should see the eight schemas listed in the table above.

---

## Login after import + Keycloak

| App | URL | Username | Password |
|-----|-----|----------|----------|
| PP IMS | http://localhost:5173 | `pp-admin` | `PpAdmin!2026xx` |
| Invest admin | http://localhost:5174/admin/login | `admin` | `Password123!` |

Then start:

- Native: `python scripts/run.py`  
- Docker: `python scripts/run.py --docker`  

See root [`README.md`](../README.md) and [`tools/README.md`](../tools/README.md).
