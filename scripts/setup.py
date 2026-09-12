#!/usr/bin/env python3
"""
One-time project setup (Windows + Linux).

From project root (recommended):
  python setup.py            # Docker when Docker is available (clone-friendly default)
  python setup.py --docker   # force Docker image build
  python setup.py --native   # local MySQL (root/empty) + Maven/npm on the host

Native MySQL: root / (empty password) — XAMPP style.
Docker MySQL: root / root (inside Compose).

Imports MySQL dumps from databases/ only when a database is missing (native).
Docker loads databases/*.sql on first empty MySQL volume.
"""

from __future__ import annotations

import argparse
import hashlib
import os
import platform
import shutil
import socket
import subprocess
import sys
import tarfile
import time
import zipfile
from pathlib import Path
from urllib.request import urlretrieve

ROOT = Path(__file__).resolve().parents[1]
IS_WIN = platform.system() == "Windows"
KC_VERSION = "26.7.1"
KF_VERSION = "4.3.1"
KC_URL = f"https://github.com/keycloak/keycloak/releases/download/{KC_VERSION}/keycloak-{KC_VERSION}.zip"
KF_URL = f"https://archive.apache.org/dist/kafka/{KF_VERSION}/kafka_2.13-{KF_VERSION}.tgz"
GGUF_NAME = "Llama-3.2-3B-Instruct-Q4_K_M.gguf"
GGUF_URL = (
    "https://huggingface.co/bartowski/Llama-3.2-3B-Instruct-GGUF/resolve/main/"
    + GGUF_NAME
)

SQL_DBS = {
    "pp_admin_db.sql": "pp_admin_db",
    "pp_cncpp_db.sql": "pp_cncpp_db",
    "pp_cms_db.sql": "pp_cms_db",
    "pp_notification_db.sql": "pp_notification_db",
    "audit_db.sql": "audit_db",
    "invest_cms_db.sql": "invest_cms_db",
    "invest_catalog_db.sql": "invest_catalog_db",
    "invest_simulator_db.sql": "invest_simulator_db",
}
JAR_MARKERS = [
    "platform/api-gateway/target/api-gateway-1.0.0-SNAPSHOT.jar",
    "investissement/investment-bff/target/investment-bff-1.0.0-SNAPSHOT.jar",
]


def log(msg: str) -> None:
    print(msg, flush=True)


def ok(msg: str) -> None:
    log(f"[OK] {msg}")


def warn(msg: str) -> None:
    log(f"[WARN] {msg}")


def fail(msg: str) -> None:
    log(f"[FAIL] {msg}")
    sys.exit(1)


def run(cmd: list[str] | str, cwd: Path | None = None, check: bool = True, env: dict | None = None) -> int:
    log(f"$ {cmd if isinstance(cmd, str) else ' '.join(cmd)}")
    completed = subprocess.run(
        cmd,
        cwd=str(cwd or ROOT),
        shell=isinstance(cmd, str),
        env=env,
    )
    if check and completed.returncode != 0:
        fail(f"Command failed with exit {completed.returncode}: {cmd}")
    return completed.returncode


def which(name: str) -> str | None:
    return shutil.which(name)


def port_open(port: int, host: str = "127.0.0.1", timeout: float = 0.4) -> bool:
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except OSError:
        return False


def download(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    log(f"[download] {url}")
    log(f"           -> {dest}")

    def _progress(block: int, block_size: int, total: int) -> None:
        if total <= 0:
            return
        done = min(block * block_size, total)
        pct = done * 100 // total
        if pct % 10 == 0:
            print(f"\r  {pct}% ({done // (1024 * 1024)} MB)", end="", flush=True)

    try:
        urlretrieve(url, tmp, _progress)
        print()
        tmp.replace(dest)
    except Exception as exc:
        if tmp.exists():
            tmp.unlink(missing_ok=True)
        fail(f"Download failed: {exc}")


def rag_venv_python() -> Path:
    if IS_WIN:
        return Path(r"C:\rag-venv\Scripts\python.exe")
    return ROOT / "investissement" / "invest-rag-assistant" / ".venv" / "bin" / "python"


def rag_venv_root() -> Path:
    if IS_WIN:
        return Path(r"C:\rag-venv")
    return ROOT / "investissement" / "invest-rag-assistant" / ".venv"


def find_mysql() -> str | None:
    """Prefer XAMPP mysql (empty-password native) then PATH / MySQL Server clients."""
    candidates = []
    env = os.environ.get("MYSQL_EXE")
    if env:
        candidates.append(env)
    if IS_WIN:
        candidates.extend(
            [
                r"C:\xampp\mysql\bin\mysql.exe",
                r"C:\Program Files\MySQL\MySQL Server 9.2\bin\mysql.exe",
                r"C:\Program Files\MySQL\MySQL Server 9.1\bin\mysql.exe",
                r"C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe",
                r"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe",
            ]
        )
    found = which("mysql")
    if found:
        candidates.append(found)
    for c in candidates:
        if c and Path(c).exists():
            return c
    return None


def detect_mysql_password() -> str:
    """
    Native mode: EMPTY password (XAMPP / project default).
    Override only with env MYSQL_ROOT_PASSWORD if you use a different local MySQL.
    Docker Compose uses root/root inside containers (not this function).
    """
    if "MYSQL_ROOT_PASSWORD" in os.environ:
        return os.environ.get("MYSQL_ROOT_PASSWORD", "")
    return ""


def mysql_base_args(mysql: str) -> list[str]:
    pwd = detect_mysql_password()
    args = [mysql, "-uroot", "--default-character-set=utf8mb4"]
    if pwd:
        args.insert(2, f"-p{pwd}")
    try:
        r = subprocess.run(
            args + ["-N", "-e", "SELECT 1"],
            capture_output=True,
            text=True,
            timeout=15,
        )
        if r.returncode == 0 and "1" in (r.stdout or ""):
            return args
    except Exception:
        pass
    fail(
        "Cannot connect to local MySQL as root with an EMPTY password.\n"
        "Native mode expects XAMPP / MySQL root without password on :3306.\n"
        "Start MySQL, then re-run setup.\n"
        "If your root has a password, set MYSQL_ROOT_PASSWORD before setup "
        "(not recommended for this project).\n"
        "Docker full stack uses its own MySQL (root/root) via: python setup.py"
    )
    return []


def schema_exists(mysql_args: list[str], schema: str) -> bool:
    try:
        out = subprocess.check_output(
            mysql_args
            + [
                "-N",
                "-e",
                f"SELECT SCHEMA_NAME FROM information_schema.SCHEMATA "
                f"WHERE SCHEMA_NAME='{schema}'",
            ],
            text=True,
            stderr=subprocess.DEVNULL,
            timeout=15,
        )
        return schema in out
    except Exception:
        return False


def schema_has_tables(mysql_args: list[str], schema: str) -> bool:
    try:
        out = subprocess.check_output(
            mysql_args
            + [
                "-N",
                "-e",
                f"SELECT COUNT(*) FROM information_schema.TABLES "
                f"WHERE TABLE_SCHEMA='{schema}'",
            ],
            text=True,
            stderr=subprocess.DEVNULL,
            timeout=15,
        )
        return int(out.strip() or "0") > 0
    except Exception:
        return False


def import_databases(force: bool = False) -> None:
    """Import dumps from databases/ only when schema is missing or empty."""
    log("=== MySQL databases (native: root / empty password) ===")
    mysql = find_mysql()
    if not mysql:
        fail(
            "mysql client not found. Install XAMPP or MySQL client, "
            "or set MYSQL_EXE, then re-run.\n"
            "Manual steps: see databases/README.md"
        )
    ok(f"mysql client: {mysql}")
    if not port_open(3306):
        fail("MySQL is not listening on :3306. Start MySQL / XAMPP, then re-run.")
    args = mysql_base_args(mysql)
    pwd = detect_mysql_password()
    ok(f"mysql auth: root/{'(empty)' if pwd == '' else '***'}")

    db_dir = ROOT / "databases"
    imported = 0
    skipped = 0
    for name, schema in SQL_DBS.items():
        path = db_dir / name
        if not path.exists():
            warn(f"Missing {name} — skip")
            continue
        if not force and schema_exists(args, schema) and schema_has_tables(args, schema):
            ok(f"{schema} already present — skip import")
            skipped += 1
            continue
        log(f"[import] {name} -> {schema}")
        sql = path.read_text(encoding="utf-8")
        proc = subprocess.run(args, input=sql, text=True, cwd=str(db_dir))
        if proc.returncode != 0:
            warn(f"Import of {name} returned {proc.returncode}")
        else:
            ok(name)
            imported += 1
    log(f"Database import done (imported={imported}, skipped={skipped})")


def ensure_gguf() -> None:
    rag = ROOT / "investissement" / "invest-rag-assistant"
    models = rag / "models"
    models.mkdir(parents=True, exist_ok=True)
    gguf = models / GGUF_NAME
    if not gguf.exists():
        log("[download] GGUF model (~2 GB) — required for chat answers")
        download(GGUF_URL, gguf)
    ok(f"Model: {gguf.name}")
    env_ex = rag / ".env.example"
    env = rag / ".env"
    if not env.exists() and env_ex.exists():
        shutil.copy(env_ex, env)
        ok(".env created from .env.example")


def build_backends() -> None:
    log("=== Maven package ===")
    run(["mvn", "-DskipTests", "package"], cwd=ROOT)
    marker = ROOT / JAR_MARKERS[0]
    if not marker.exists():
        fail("Maven finished but gateway JAR is missing")
    ok("Backend JARs ready")


def install_frontends() -> None:
    log("=== Frontends (npm) ===")
    for rel in ("frontends/fe-pp", "frontends/fe-invest"):
        d = ROOT / rel
        nm = d / "node_modules"
        if nm.exists():
            ok(f"{rel} node_modules exists")
            continue
        run(["npm", "install", "--no-fund", "--no-audit"], cwd=d)
        ok(f"{rel} installed")


def ensure_keycloak_kafka() -> None:
    log("=== Keycloak + Kafka under tools/ (native mode) ===")
    tools = ROOT / "tools"
    tools.mkdir(exist_ok=True)
    kc_dir = tools / f"keycloak-{KC_VERSION}"
    kf_dir = tools / f"kafka_2.13-{KF_VERSION}"

    kc_bin = kc_dir / "bin" / ("kc.bat" if IS_WIN else "kc.sh")
    if not kc_bin.exists():
        archive = tools / f"keycloak-{KC_VERSION}.zip"
        if not archive.exists():
            download(KC_URL, archive)
        log("[extract] Keycloak...")
        with zipfile.ZipFile(archive, "r") as zf:
            zf.extractall(tools)
        if not kc_bin.exists():
            fail(f"Keycloak extract failed — missing {kc_bin}")
    ok(f"Keycloak at {kc_dir}")

    kf_start = kf_dir / "bin" / ("windows/kafka-server-start.bat" if IS_WIN else "kafka-server-start.sh")
    if not kf_start.exists():
        archive = tools / f"kafka_2.13-{KF_VERSION}.tgz"
        if not archive.exists():
            download(KF_URL, archive)
        log("[extract] Kafka...")
        with tarfile.open(archive, "r:gz") as tf:
            tf.extractall(tools)
        if not kf_start.exists():
            fail(f"Kafka extract failed — missing {kf_start}")
    ok(f"Kafka at {kf_dir}")

    if IS_WIN:
        for link, target in [(Path(r"C:\keycloak"), kc_dir), (Path(r"C:\kafka"), kf_dir)]:
            if (link / "bin").exists():
                ok(f"Junction {link} ok")
                continue
            if link.exists():
                try:
                    link.rmdir()
                except OSError:
                    warn(f"Could not refresh {link}")
                    continue
            run(f'mklink /J "{link}" "{target}"', check=False)
            if link.exists():
                ok(f"Created junction {link}")


def setup_rag_native() -> None:
    log("=== RAG assistant (Python + model) ===")
    ensure_gguf()
    rag = ROOT / "investissement" / "invest-rag-assistant"
    req = rag / "requirements.txt"
    venv_root = rag_venv_root()
    py = rag_venv_python()
    if not py.exists():
        log(f"[venv] creating {venv_root}")
        run([sys.executable, "-m", "venv", str(venv_root)])
    ok(f"venv: {py}")

    stamp = venv_root / ".requirements.sha256"
    req_hash = hashlib.sha256(req.read_bytes()).hexdigest()
    need_pip = True
    if stamp.exists() and stamp.read_text(encoding="ascii").strip() == req_hash:
        need_pip = False
    if need_pip:
        run([str(py), "-m", "pip", "install", "--upgrade", "pip"])
        run(
            [
                str(py),
                "-m",
                "pip",
                "install",
                "--extra-index-url",
                "https://download.pytorch.org/whl/cpu",
                "-r",
                str(req),
            ]
        )
        stamp.write_text(req_hash, encoding="ascii")
        ok("RAG Python dependencies installed")
    else:
        ok("RAG Python dependencies already installed")

    mig = rag / "migration.py"
    if mig.exists():
        run([str(py), str(mig)], cwd=rag, check=False)
        ok("RAG DB migrated")

    if which("docker"):
        log("[docker] pulling llama.cpp image (optional for chat answers)")
        run(
            ["docker", "compose", "-f", "docker-compose.llama.yml", "pull"],
            cwd=rag,
            check=False,
        )
    else:
        warn("No Docker — native mode will run without llama.cpp (chat may not answer)")


def check_prereqs_native() -> None:
    log("=== Prerequisites (native) ===")
    missing = []
    for tool, label in [
        ("java", "Java 21"),
        ("mvn", "Maven 3.9+"),
        ("node", "Node.js 18+"),
        ("npm", "npm"),
        ("python", "Python 3.11+"),
        ("redis-cli", "Redis (redis-cli)"),
    ]:
        if which(tool):
            ok(label)
        else:
            missing.append(label)
    if which("docker"):
        ok("Docker (optional — used only for llama.cpp chat)")
    else:
        warn("Docker not found — chat answers need llama.cpp (Docker) or use --docker full stack")

    if missing:
        fail("Missing tools: " + ", ".join(missing) + "\nSee README.md")

    if sys.version_info < (3, 11):
        fail(f"Python 3.11+ required (found {sys.version.split()[0]})")
    ok(f"Python {sys.version.split()[0]}")

    if not port_open(3306):
        fail("MySQL is not listening on :3306. Start MySQL / XAMPP (root with EMPTY password), then re-run setup.")
    ok("MySQL :3306 (expect root / empty password)")

    try:
        pong = subprocess.check_output(["redis-cli", "ping"], text=True).strip()
        if pong != "PONG":
            fail("Redis did not return PONG")
    except Exception:
        fail("Redis is not responding (redis-cli ping). Start Redis, then re-run setup.")
    ok("Redis :6379")


def check_disk_space_for_docker(min_gb: float = 5.0) -> None:
    """Fail early if the Docker data drive is almost full (common Desktop hang cause)."""
    try:
        usage = shutil.disk_usage(str(ROOT))
        free_gb = usage.free / (1024**3)
        if free_gb < min_gb:
            fail(
                f"Only {free_gb:.1f} GB free on the project drive — need ~{min_gb:.0f}+ GB free "
                "before Docker builds (images + MySQL + model).\n"
                "Free disk space, then re-run setup."
            )
        ok(f"Disk free: {free_gb:.1f} GB")
    except Exception as exc:
        warn(f"Could not check disk space: {exc}")


def wait_for_docker(seconds: int = 180) -> None:
    """Wait until Docker daemon answers."""
    if not which("docker"):
        fail("Docker is not installed. Install Docker Desktop / Engine, then re-run.")
    if IS_WIN:
        for name in ("docker-mcp", "docker-offload"):
            subprocess.run(
                ["taskkill", "/F", "/IM", f"{name}.exe"],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
    deadline = time.time() + seconds
    log(f"[docker] waiting for daemon (up to {seconds}s)...")
    while time.time() < deadline:
        try:
            r = subprocess.run(
                ["docker", "info"],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=20,
            )
            if r.returncode == 0:
                ok("Docker daemon is running")
                return
        except Exception:
            pass
        time.sleep(5)
    fail(
        "Docker daemon did not become ready.\n"
        "Start Docker Desktop / Docker Engine, wait until healthy, then re-run.\n"
        "Windows lingering processes: taskkill /F /IM docker-mcp.exe & taskkill /F /IM docker-offload.exe"
    )


def docker_compose_build_phased() -> None:
    """Build images in phases (safer for Docker Desktop). Maven runs inside Dockerfile.jvm."""
    env = os.environ.copy()
    env["DOCKER_BUILDKIT"] = "1"
    env["COMPOSE_DOCKER_CLI_BUILD"] = "1"
    phases = [
        ["discovery-server", "config-server"],
        [
            "audit-logging",
            "invest-catalog",
            "invest-cms",
            "invest-simulator",
            "pp-admin",
            "cncpp-workflow",
            "pp-cms",
            "pp-notification",
        ],
        ["pp-bff", "investment-bff", "api-gateway"],
        ["fe-pp", "fe-invest"],
        ["invest-rag-assistant"],
    ]
    for i, services in enumerate(phases, 1):
        log(f"[docker] build phase {i}/{len(phases)}: {', '.join(services)}")
        rc = subprocess.run(
            ["docker", "compose", "build", "--parallel"] + services,
            cwd=str(ROOT),
            env=env,
        ).returncode
        if rc != 0:
            fail(f"docker compose build failed in phase {i}: {services}")
        time.sleep(2)
    ok("All Docker images built")


def check_prereqs_docker() -> None:
    log("=== Prerequisites (Docker full stack) ===")
    missing = []
    for tool, label in [
        ("docker", "Docker Desktop / Engine"),
        ("python", "Python 3.11+ (scripts only)"),
    ]:
        if which(tool) or (tool == "python" and which("python3")):
            ok(label)
        else:
            missing.append(label)
    if missing:
        fail("Missing tools: " + ", ".join(missing))
    wait_for_docker(180)


def setup_docker() -> None:
    check_prereqs_docker()
    check_disk_space_for_docker(5.0)
    ensure_gguf()
    log("=== Docker compose build (Maven + Node inside images; no host Java/Maven) ===")
    docker_compose_build_phased()
    write_ready_marker("docker")
    log("")
    log("=" * 60)
    log("SETUP COMPLETE (Docker mode).")
    log("NEED NOW: run the full stack in Docker:")
    log("")
    log("  python run.py")
    log("")
    log("Stop later:  python run.py --stop")
    log("MySQL dumps load on first empty Docker volume (container user root/root).")
    log("Host ports: MySQL 3307, Redis 6380.")
    log("Accounts are created automatically on run (see README).")
    log("Laptop needs: Docker + Python (scripts). Java/Maven/Node build inside Docker.")
    log("=" * 60)


def setup_native() -> None:
    check_prereqs_native()
    ensure_keycloak_kafka()
    import_databases(force=False)
    build_backends()
    install_frontends()
    setup_rag_native()
    write_ready_marker("native")
    log("")
    log("=" * 60)
    log("SETUP COMPLETE (native mode — without full-stack Docker).")
    log("NEED NOW: run the project end to end:")
    log("")
    if IS_WIN:
        log("  python run.py --native")
    else:
        log("  python3 run.py --native")
    log("")
    log("Keep MySQL (:3306, root/empty) and Redis (:6379) running.")
    log("Optional chat LLM: Docker Desktop (llama.cpp only).")
    log("To stop later:  python run.py --native --stop")
    log("=" * 60)


def write_ready_marker(mode: str) -> None:
    marker = ROOT / "scripts" / ".setup-complete"
    marker.write_text(f"setup-ok\nmode={mode}\n", encoding="utf-8")
    ok(f"Wrote {marker.relative_to(ROOT)}")


def main() -> None:
    parser = argparse.ArgumentParser(description="One-time setup for PP + Invest stack")
    g = parser.add_mutually_exclusive_group()
    g.add_argument(
        "--docker",
        action="store_true",
        help="Prepare full Docker stack (default when Docker is available)",
    )
    g.add_argument(
        "--native",
        action="store_true",
        help="Prepare native stack (Java/Maven/Node + local MySQL/Redis)",
    )
    parser.add_argument(
        "--force-db-import",
        action="store_true",
        help="Re-import all SQL dumps even if schemas already exist (native only)",
    )
    args = parser.parse_args()
    os.chdir(ROOT)
    log("")
    log("Investissement + Politique Publique — SETUP")
    log(f"Root: {ROOT}")
    log(f"OS:   {platform.system()} {platform.release()}")
    log("")

    if args.force_db_import and not args.docker:
        check_prereqs_native()
        ensure_keycloak_kafka()
        import_databases(force=True)
        build_backends()
        install_frontends()
        setup_rag_native()
        write_ready_marker("native")
        log("FORCE DB IMPORT + setup finished. Run: python run.py --native")
        return

    # Default: Docker when daemon is available (clone → setup → run with no flags).
    use_docker = args.docker or (not args.native and which("docker") is not None)
    if use_docker and not args.native:
        if not args.docker:
            log("[info] Docker detected — using Docker full-stack setup (pass --native to force local).")
        setup_docker()
    else:
        setup_native()


if __name__ == "__main__":
    main()
