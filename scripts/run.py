#!/usr/bin/env python3
"""
Start or stop the full local stack (Windows + Linux).

From project root (recommended):
  python run.py              # Docker if setup was Docker / Docker available
  python run.py --stop
  python run.py --docker     # force Docker compose stack
  python run.py --native     # force native (local MySQL/Redis/JARs)
  python run.py --native --stop
"""

from __future__ import annotations

import argparse
import os
import platform
import shutil
import socket
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
try:
    from setup import import_databases, detect_mysql_password, wait_for_docker  # noqa: E402
except Exception:  # pragma: no cover
    import_databases = None  # type: ignore
    detect_mysql_password = None  # type: ignore

    def wait_for_docker(seconds: int = 180) -> None:  # type: ignore
        if not shutil.which("docker"):
            fail("Docker is not installed")
        deadline = time.time() + seconds
        while time.time() < deadline:
            try:
                if subprocess.run(
                    ["docker", "info"],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    timeout=20,
                ).returncode == 0:
                    return
            except Exception:
                pass
            time.sleep(5)
        fail("Docker daemon is not running — start Docker Desktop")

# Filled in start_all() for Spring datasource overrides
MYSQL_PASSWORD: str = ""

# Host ports published by docker-compose (must be free before `compose up`)
DOCKER_APP_PORTS = [
    8081, 9092, 9093, 8761, 8888, 8080, 8082, 8083,
    8091, 8092, 8093, 8094, 8095, 8096, 8097, 8098,
    8100, 8101, 5173, 5174,
]
IS_WIN = platform.system() == "Windows"
LOG_DIR = ROOT / "docs" / "inventory"
SETUP_MARKER = ROOT / "scripts" / ".setup-complete"

PORTS = [
    8081, 9092, 9093, 8761, 8888, 8080, 8082, 8083,
    8091, 8092, 8093, 8094, 8095, 8096, 8097, 8098, 8100, 8101,
    5173, 5174,
]

JARS = [
    ("discovery-server", 8761, "platform/discovery-server/target/discovery-server-1.0.0-SNAPSHOT.jar", "platform/discovery-server"),
    ("config-server", 8888, "platform/config-server/target/config-server-1.0.0-SNAPSHOT.jar", "platform/config-server"),
    ("audit-logging", 8098, "platform/audit-logging/target/audit-logging-1.0.0-SNAPSHOT.jar", "platform/audit-logging"),
    ("invest-catalog", 8091, "investissement/invest-catalog/target/invest-catalog-1.0.0-SNAPSHOT.jar", "investissement/invest-catalog"),
    ("invest-cms", 8092, "investissement/invest-cms/target/invest-cms-1.0.0-SNAPSHOT.jar", "investissement/invest-cms"),
    ("invest-simulator", 8093, "investissement/invest-simulator/target/invest-simulator-1.0.0-SNAPSHOT.jar", "investissement/invest-simulator"),
    ("pp-admin", 8094, "pp/pp-admin/target/pp-admin-1.0.0-SNAPSHOT.jar", "pp/pp-admin"),
    ("cncpp-workflow", 8095, "pp/cncpp-workflow/target/cncpp-workflow-1.0.0-SNAPSHOT.jar", "pp/cncpp-workflow"),
    ("pp-cms", 8096, "pp/pp-cms/target/pp-cms-1.0.0-SNAPSHOT.jar", "pp/pp-cms"),
    ("pp-notification", 8097, "pp/pp-notification/target/pp-notification-1.0.0-SNAPSHOT.jar", "pp/pp-notification"),
    ("pp-bff", 8082, "pp/pp-bff/target/pp-bff-1.0.0-SNAPSHOT.jar", "pp/pp-bff"),
    ("investment-bff", 8083, "investissement/investment-bff/target/investment-bff-1.0.0-SNAPSHOT.jar", "investissement/investment-bff"),
    ("api-gateway", 8080, "platform/api-gateway/target/api-gateway-1.0.0-SNAPSHOT.jar", "platform/api-gateway"),
]

TOPICS = [
    "pfe.audit.events",
    "pfe.policy.published",
    "pfe.notification.events",
    "pfe.user.provisioned",
]


def log(msg: str) -> None:
    print(msg, flush=True)


def fail(msg: str) -> None:
    log(f"[FAIL] {msg}")
    sys.exit(1)


def port_open(port: int, host: str = "127.0.0.1", timeout: float = 0.25) -> bool:
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except OSError:
        return False


def wait_port(port: int, seconds: int = 90) -> bool:
    deadline = time.time() + seconds
    while time.time() < deadline:
        if port_open(port):
            return True
        time.sleep(0.8)
    return False


def wait_http(url: str, seconds: int = 180, ok_codes: tuple[int, ...] = (200, 302)) -> bool:
    """Wait until URL returns one of ok_codes (avoids declaring Ready while BFFs are still starting)."""
    deadline = time.time() + seconds
    while time.time() < deadline:
        try:
            import urllib.request

            req = urllib.request.Request(url, method="GET")
            with urllib.request.urlopen(req, timeout=5) as resp:
                if resp.status in ok_codes:
                    return True
        except Exception:
            pass
        time.sleep(2)
    return False


def which(name: str) -> str | None:
    return shutil.which(name)


def rag_python() -> Path:
    if IS_WIN:
        return Path(r"C:\rag-venv\Scripts\python.exe")
    return ROOT / "investissement" / "invest-rag-assistant" / ".venv" / "bin" / "python"


def keycloak_home() -> Path:
    if IS_WIN and (Path(r"C:\keycloak") / "bin" / "kc.bat").exists():
        return Path(r"C:\keycloak")
    return ROOT / "tools" / "keycloak-26.7.1"


def kafka_home() -> Path:
    if IS_WIN and (Path(r"C:\kafka") / "bin" / "windows" / "kafka-server-start.bat").exists():
        return Path(r"C:\kafka")
    return ROOT / "tools" / "kafka_2.13-4.3.1"


def kafka_data_dir() -> Path:
    if IS_WIN:
        return Path(r"C:\kafka-data")
    return Path.home() / "kafka-data-pfe"


def start_detached(title: str, cwd: Path, command: str | list[str], log_file: Path, extra_env: dict[str, str] | None = None) -> None:
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    log_file.parent.mkdir(parents=True, exist_ok=True)
    env_lines = ""
    if extra_env:
        for k, v in extra_env.items():
            if IS_WIN:
                env_lines += f"set {k}={v}&& "
            else:
                pass
    if IS_WIN:
        if isinstance(command, list):
            parts = [f'"{c}"' if ((" " in str(c)) or ("&" in str(c))) else str(c) for c in command]
            inner = " ".join(parts)
        else:
            inner = command
        # Use a tiny wrapper .cmd so quoting/redirection is reliable with `start`.
        wrapper = LOG_DIR / f"_start_{title}.cmd"
        wrapper.write_text(
            f"@echo off\r\ncd /d \"{cwd}\"\r\n{env_lines}{inner} > \"{log_file}\" 2>&1\r\n",
            encoding="ascii",
            errors="ignore",
        )
        subprocess.Popen(
            f'start "{title}" /min \"{wrapper}\"',
            cwd=str(cwd),
            shell=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    else:
        cmd = command if isinstance(command, list) else ["bash", "-lc", command]
        env = os.environ.copy()
        if extra_env:
            env.update(extra_env)
        with open(log_file, "ab") as lf:
            subprocess.Popen(
                cmd,
                cwd=str(cwd),
                stdout=lf,
                stderr=subprocess.STDOUT,
                start_new_session=True,
                env=env,
            )


def stop_port(port: int) -> None:
    if IS_WIN:
        try:
            out = subprocess.check_output(
                ["powershell", "-NoProfile", "-Command",
                 f"(Get-NetTCPConnection -LocalPort {port} -State Listen -ErrorAction SilentlyContinue)."
                 f"OwningProcess | Sort-Object -Unique"],
                text=True,
                stderr=subprocess.DEVNULL,
            )
            for line in out.splitlines():
                line = line.strip()
                if line.isdigit() and int(line) > 0:
                    subprocess.run(["taskkill", "/F", "/PID", line], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception:
            pass
    else:
        try:
            out = subprocess.check_output(["bash", "-lc", f"lsof -t -iTCP:{port} -sTCP:LISTEN || true"], text=True)
            for pid in out.split():
                if pid.isdigit():
                    subprocess.run(["kill", "-9", pid], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception:
            pass


def read_text_auto(path: Path) -> str:
    raw = path.read_bytes()
    if raw.startswith(b"\xff\xfe") or raw.startswith(b"\xfe\xff"):
        return raw.decode("utf-16")
    if raw.startswith(b"\xef\xbb\xbf"):
        return raw.decode("utf-8-sig")
    # UTF-16 LE without BOM (null every other byte in ASCII range)
    if len(raw) >= 4 and raw[1] == 0 and raw[3] == 0 and raw[0] != 0:
        return raw.decode("utf-16-le")
    return raw.decode("utf-8", errors="replace")


def ensure_kafka_config(kf: Path) -> Path:
    data = kafka_data_dir()
    data.mkdir(parents=True, exist_ok=True)
    src = kf / "config" / "server.properties"
    dest = kf / "config" / "server-local.properties"
    if not src.exists():
        fail(f"Missing {src} — run: python setup.py")
    text = read_text_auto(src)
    # Strip leftover NULs if a bad encoding slipped through
    text = text.replace("\x00", "")
    log_dirs = str(data).replace("\\", "/")
    text = text.replace("log.dirs=/tmp/kraft-combined-logs", f"log.dirs={log_dirs}")
    lines = []
    saw_log_dirs = False
    for line in text.splitlines():
        if line.startswith("log.dirs="):
            lines.append(f"log.dirs={log_dirs}")
            saw_log_dirs = True
        else:
            lines.append(line)
    if not saw_log_dirs:
        lines.append(f"log.dirs={log_dirs}")
    text = "\n".join(lines) + "\n"
    if "process.roles=" not in text:
        fail(f"Invalid Kafka config (no process.roles) in {src}")
    # Kafka requires plain UTF-8 / ASCII — never UTF-16
    dest.write_bytes(text.encode("utf-8"))

    meta = data / "meta.properties"
    if not meta.exists():
        log("[kafka] formatting storage (once)...")
        if IS_WIN:
            uuid_out = subprocess.check_output(
                ["cmd", "/c", "bin\\windows\\kafka-storage.bat", "random-uuid"],
                cwd=str(kf),
                text=True,
                stderr=subprocess.STDOUT,
            )
        else:
            uuid_out = subprocess.check_output(
                ["bash", "bin/kafka-storage.sh", "random-uuid"],
                cwd=str(kf),
                text=True,
                stderr=subprocess.STDOUT,
            )
        cid = ""
        for line in uuid_out.splitlines():
            s = line.strip()
            if len(s) >= 10 and all(c.isalnum() or c in "-_" for c in s):
                cid = s
        if not cid:
            fail("Could not read Kafka cluster id")
        fmt = [
            ("bin\\windows\\kafka-storage.bat" if IS_WIN else "bin/kafka-storage.sh"),
            "format", "-t", cid, "-c", "config/server-local.properties",
            "--standalone", "--ignore-formatted",
        ]
        if IS_WIN:
            subprocess.run(["cmd", "/c"] + fmt, cwd=str(kf), check=False)
        else:
            subprocess.run(["bash"] + fmt, cwd=str(kf), check=False)
    return dest


def start_keycloak(kc: Path) -> None:
    if port_open(8081):
        log("[skip] Keycloak :8081")
        return
    log("[start] Keycloak :8081")
    log_file = LOG_DIR / "keycloak.log"
    env_prefix = "set KEYCLOAK_ADMIN=admin&& set KEYCLOAK_ADMIN_PASSWORD=admin&& "
    if IS_WIN:
        bat = kc / "bin" / "kc.bat"
        cmd = f'{env_prefix}"{bat}" start-dev --http-port=8081'
        start_detached("keycloak", kc, cmd, log_file)
    else:
        sh = kc / "bin" / "kc.sh"
        os.chmod(sh, 0o755)
        env = os.environ.copy()
        env["KEYCLOAK_ADMIN"] = "admin"
        env["KEYCLOAK_ADMIN_PASSWORD"] = "admin"
        with open(log_file, "ab") as lf:
            subprocess.Popen(
                [str(sh), "start-dev", "--http-port=8081"],
                cwd=str(kc),
                env=env,
                stdout=lf,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )


def start_kafka(kf: Path, props: Path) -> None:
    if port_open(9092):
        log("[skip] Kafka :9092")
        return
    log("[start] Kafka :9092")
    log_file = LOG_DIR / "kafka.log"
    if IS_WIN:
        bat = kf / "bin" / "windows" / "kafka-server-start.bat"
        cmd = f'"{bat}" "{props}"'
        start_detached("kafka", kf, cmd, log_file)
    else:
        sh = kf / "bin" / "kafka-server-start.sh"
        os.chmod(sh, 0o755)
        with open(log_file, "ab") as lf:
            subprocess.Popen(
                [str(sh), str(props)],
                cwd=str(kf),
                stdout=lf,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )


def ensure_topics(kf: Path) -> None:
    log("Ensuring Kafka topics...")
    if IS_WIN:
        topics_bat = kf / "bin" / "windows" / "kafka-topics.bat"
        for t in TOPICS:
            subprocess.run(
                [
                    "cmd", "/c",
                    f'"{topics_bat}" --bootstrap-server localhost:9092 --create --if-not-exists '
                    f"--topic {t} --partitions 3 --replication-factor 1 --config retention.ms=604800000",
                ],
                cwd=str(kf),
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
    else:
        topics_sh = kf / "bin" / "kafka-topics.sh"
        os.chmod(topics_sh, 0o755)
        for t in TOPICS:
            subprocess.run(
                [
                    str(topics_sh),
                    "--bootstrap-server", "localhost:9092",
                    "--create", "--if-not-exists",
                    "--topic", t,
                    "--partitions", "3",
                    "--replication-factor", "1",
                    "--config", "retention.ms=604800000",
                ],
                cwd=str(kf),
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )


def spring_db_env() -> dict[str, str]:
    """
    Native JARs use application.yml password (empty).
    Only override if MYSQL_ROOT_PASSWORD is explicitly set.
    """
    global MYSQL_PASSWORD
    env: dict[str, str] = {}
    if MYSQL_PASSWORD:
        env["SPRING_DATASOURCE_PASSWORD"] = MYSQL_PASSWORD
        env["SPRING_DATASOURCE_USERNAME"] = "root"
    return env


def start_jar(name: str, port: int, rel_jar: str, rel_wd: str) -> None:
    if port_open(port):
        log(f"[skip] {name} :{port}")
        return
    jar = ROOT / rel_jar
    wd = ROOT / rel_wd
    if not jar.exists():
        fail(f"Missing JAR {jar}\nRun first: python setup.py")
    log(f"[start] {name} -> :{port}")
    log_file = LOG_DIR / f"{name}.log"
    start_detached(name, wd, ["java", "-jar", str(jar)], log_file, extra_env=spring_db_env())


def start_frontend(name: str, port: int, rel: str) -> None:
    if port_open(port):
        log(f"[skip] {name} :{port}")
        return
    d = ROOT / rel
    if not (d / "package.json").exists():
        fail(f"Missing frontend {d}")
    if not (d / "node_modules").exists():
        log(f"[npm] install {rel}")
        subprocess.run(["npm", "install", "--no-fund", "--no-audit"], cwd=str(d), check=True)
    log(f"[start] {name} -> :{port}")
    log_file = LOG_DIR / f"{name}.log"
    if IS_WIN:
        start_detached(name, d, "npm run dev", log_file)
    else:
        with open(log_file, "ab") as lf:
            subprocess.Popen(
                ["npm", "run", "dev"],
                cwd=str(d),
                stdout=lf,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )


def start_llama() -> None:
    if port_open(8101):
        log("[skip] llama.cpp :8101")
        return
    if not which("docker"):
        log("[warn] Docker missing — native mode continues without LLM (chat may not answer)")
        log("       Use full Docker stack instead: python run.py --docker")
        return
    rag = ROOT / "investissement" / "invest-rag-assistant"
    compose = rag / "docker-compose.llama.yml"
    if not compose.exists():
        log("[warn] docker-compose.llama.yml missing")
        return
    gguf = rag / "models" / "Llama-3.2-3B-Instruct-Q4_K_M.gguf"
    if not gguf.exists():
        log("[warn] GGUF model missing — run: python setup.py")
        return
    log("[start] llama.cpp -> :8101 (background warm-up)")
    subprocess.run(
        ["docker", "compose", "-f", "docker-compose.llama.yml", "up", "-d"],
        cwd=str(rag),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def start_rag() -> None:
    if port_open(8100):
        log("[skip] invest-rag-assistant :8100")
        return
    py = rag_python()
    if not py.exists():
        log("[warn] RAG venv missing — run: python setup.py")
        return
    rag = ROOT / "investissement" / "invest-rag-assistant"
    run_py = rag / "run.py"
    log("[start] invest-rag-assistant -> :8100")
    log_file = LOG_DIR / "invest-rag-assistant.log"
    start_detached("invest-rag-assistant", rag, [str(py), str(run_py)], log_file)


def free_docker_app_ports() -> None:
    """Stop native listeners that clash with Compose-published ports (not MySQL 3306 / Redis 6379)."""
    busy = [p for p in DOCKER_APP_PORTS if port_open(p)]
    if not busy:
        log("OK no conflicting app ports")
        return
    log(f"[docker] freeing conflicting ports: {busy}")
    for p in busy:
        stop_port(p)
    time.sleep(2)
    still = [p for p in busy if port_open(p)]
    if still:
        fail(
            "These ports are still in use and block Docker: "
            + ", ".join(f":{p}" for p in still)
            + "\nStop the native stack first: python run.py --stop"
        )
    log("[OK] Conflicting ports freed")


def stop_docker() -> None:
    log("Stopping Docker stack (docker compose down)...")
    if not which("docker"):
        fail("Docker not found")
    try:
        wait_for_docker(60)
    except SystemExit:
        log("[warn] Docker daemon not reachable — nothing to stop via compose")
        return
    subprocess.run(["docker", "compose", "down"], cwd=str(ROOT), check=False)
    log("Done. Docker volumes (MySQL data, Kafka) were kept.")


def seed_portal_accounts(*, required: bool = True) -> None:
    """Create README login users + align BFF client secrets/redirect URIs in Keycloak."""
    seed = ROOT / "scripts" / "seed_keycloak_users.py"
    if not seed.is_file():
        msg = (
            "Missing scripts/seed_keycloak_users.py — portal logins will not work.\n"
            "Restore that file from the repository."
        )
        if required:
            fail(msg)
        log(f"[WARN] {msg}")
        return

    log("Seeding Keycloak portal admin users (pp-admin + invest admin)...")
    last_rc = 1
    for attempt in range(1, 6):
        last_rc = subprocess.run([sys.executable, str(seed)], cwd=str(ROOT)).returncode
        if last_rc == 0:
            log("[OK] Portal accounts ready")
            return
        log(f"[WARN] Keycloak seed attempt {attempt}/5 failed (rc={last_rc}) — retrying…")
        time.sleep(5)
    msg = (
        "Keycloak user seed failed — login accounts are not ready.\n"
        f"  Re-run: {sys.executable} scripts/seed_keycloak_users.py\n"
        "  (or: python run.py again once Keycloak is up)"
    )
    if required:
        fail(msg)
    log(f"[WARN] {msg}")


def start_docker() -> None:
    started = time.time()
    os.chdir(ROOT)
    if not SETUP_MARKER.exists():
        fail(
            "Setup was not completed yet.\n"
            "Run first:\n"
            "  python setup.py\n"
            "Then run this again."
        )
    wait_for_docker(180)

    # Early disk check (same as setup) so compose up does not corrupt Docker on full disks
    try:
        from setup import check_disk_space_for_docker

        check_disk_space_for_docker(5.0)
    except ImportError:
        pass
    except SystemExit:
        raise

    gguf = ROOT / "investissement" / "invest-rag-assistant" / "models" / "Llama-3.2-3B-Instruct-Q4_K_M.gguf"
    if not gguf.exists():
        fail("GGUF model missing — run: python setup.py")

    free_docker_app_ports()

    log("Starting full stack with Docker Compose...")
    log("First start may take several minutes (MySQL import + image warm-up).")
    log("Host MySQL/Redis may stay on :3306/:6379 — Docker uses :3307/:6380 on the host.")
    rc = subprocess.run(["docker", "compose", "up", "-d"], cwd=str(ROOT)).returncode
    if rc != 0:
        fail(
            "docker compose up failed.\n"
            "Check: docker compose logs --tail=80\n"
            "If an image is missing: python setup.py"
        )

    log("Waiting for gateway :8080 and frontends...")
    if not wait_port(8080, 300):
        fail("Gateway :8080 did not open — see: docker compose logs api-gateway")
    wait_port(5173, 180)
    wait_port(5174, 180)
    wait_port(8100, 240)
    wait_port(8081, 180)
    log("Waiting for PP + Invest BFFs via gateway (OAuth/login ready)...")
    if not wait_http("http://localhost:8080/pp/api/me", 240, (200,)):
        log("[WARN] PP BFF not ready on /pp/api/me — login may 503 until it finishes starting")
    if not wait_http("http://localhost:8080/invest/api/me", 240, (200,)):
        log("[WARN] Invest BFF not ready on /invest/api/me — login may 503 until it finishes starting")
    if not wait_http("http://localhost:8080/pp/oauth2/authorization/keycloak", 120, (302,)):
        log("[WARN] PP OAuth start did not return 302 — check: docker compose logs pp-bff api-gateway")
    if not wait_http("http://localhost:8080/invest/oauth2/authorization/keycloak", 120, (302,)):
        log("[WARN] Invest OAuth start did not return 302 — check: docker compose logs investment-bff api-gateway")
    # Also verify same-origin FE proxies (what the browser uses after login)
    if not wait_http("http://localhost:5174/invest/oauth2/authorization/keycloak", 90, (302,)):
        log("[WARN] Invest FE OAuth proxy not ready — check: docker compose logs fe-invest")
    if not wait_http("http://localhost:5173/pp/oauth2/authorization/keycloak", 90, (302,)):
        log("[WARN] PP FE OAuth proxy not ready — check: docker compose logs fe-pp")

    seed_portal_accounts(required=True)

    # Lightweight smoke — catch broken gateway/FE before declaring Ready
    smoke_ok = True
    for label, url, codes in [
        ("PP /me", "http://localhost:5173/pp/api/me", (200,)),
        ("Invest /me", "http://localhost:5174/api/me", (200,)),
        ("Invest portail", "http://localhost:5174/api/portail/health", (200, 404)),
    ]:
        if wait_http(url, 30, codes):
            log(f"[OK] smoke {label}")
        else:
            log(f"[WARN] smoke {label} failed ({url})")
            smoke_ok = False
    if not smoke_ok:
        log("[WARN] Some smoke checks failed — apps may still be warming up; retry login in 1–2 min")

    elapsed = int(time.time() - started)
    log("")
    log(f"=== Ready — Docker ({elapsed}s) ===")
    log("PP site:        http://localhost:5173")
    log("Invest site:    http://localhost:5174")
    log("Invest admin:   http://localhost:5174/admin/login  (admin / Password123!)")
    log("PP IMS:         http://localhost:5173 Connexion     (pp-admin / PpAdmin!2026xx)")
    log("Keycloak:       http://localhost:8081/admin         (admin / admin)")
    log("Gateway:        http://localhost:8080")
    log("RAG:            http://localhost:8100/health")
    log("Stop:           python run.py --stop")
    log("Logs:           docker compose logs -f")


def stop_all() -> None:
    log("Stopping native services...")
    for p in PORTS:
        stop_port(p)
    rag = ROOT / "investissement" / "invest-rag-assistant"
    if which("docker") and (rag / "docker-compose.llama.yml").exists():
        subprocess.run(
            ["docker", "compose", "-f", "docker-compose.llama.yml", "down"],
            cwd=str(rag),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    time.sleep(1)
    for p in PORTS:
        log(f"  :{p} {'STILL UP' if port_open(p) else 'stopped'}")
    log("Done. MySQL (:3306) and Redis (:6379) were left running.")


def start_all() -> None:
    started = time.time()
    os.chdir(ROOT)
    LOG_DIR.mkdir(parents=True, exist_ok=True)

    if not SETUP_MARKER.exists():
        fail(
            "Setup was not completed yet.\n"
            "Run first:\n"
            "  python setup.py\n"
            "Then run this again."
        )

    if not which("java"):
        fail("Java 21 is required")
    if not port_open(3306):
        fail("MySQL is not on :3306 — start MySQL / XAMPP first")
    try:
        pong = subprocess.check_output(["redis-cli", "ping"], text=True).strip()
        if pong != "PONG":
            fail("Redis is not responding")
    except Exception:
        fail("Redis is not responding (redis-cli ping)")
    log("OK Java, MySQL :3306, Redis :6379")

    global MYSQL_PASSWORD
    if detect_mysql_password is not None:
        MYSQL_PASSWORD = detect_mysql_password()
        if MYSQL_PASSWORD:
            log("OK MySQL using MYSQL_ROOT_PASSWORD override for Spring")
        else:
            log("OK MySQL root / empty password (native default)")
    else:
        MYSQL_PASSWORD = os.environ.get("MYSQL_ROOT_PASSWORD", "")

    # Import dumps only when schemas are missing/empty (do not block start if mysql CLI is broken)
    if import_databases is not None:
        try:
            import_databases(force=False)
        except SystemExit as exc:
            log("[warn] Database check/import skipped — MySQL client could not connect cleanly.")
            log("       If apps fail with DB errors, import manually (see databases/README.md).")
            if exc.code not in (None, 0):
                pass
        except Exception as exc:
            log(f"[warn] Database check/import skipped: {exc}")
    else:
        log("[warn] Could not load import_databases from setup.py")

    kc = keycloak_home()
    kf = kafka_home()
    if not ((kc / "bin" / ("kc.bat" if IS_WIN else "kc.sh")).exists()):
        fail("Keycloak not found — run: python setup.py")
    kafka_start = (
        kf / "bin" / "windows" / "kafka-server-start.bat"
        if IS_WIN
        else kf / "bin" / "kafka-server-start.sh"
    )
    if not kafka_start.exists():
        fail("Kafka not found — run: python setup.py")

    props = ensure_kafka_config(kf)

    # Parallel infra
    start_keycloak(kc)
    start_kafka(kf, props)
    start_llama()

    log("Waiting for Keycloak + Kafka...")
    if not wait_port(8081, 120):
        fail("Keycloak did not open :8081 — see docs/inventory/keycloak.log")
    if not wait_port(9092, 120):
        fail("Kafka did not open :9092 — see docs/inventory/kafka.log")
    log("OK Keycloak :8081  Kafka :9092")
    ensure_topics(kf)
    seed_portal_accounts(required=True)

    # Eureka then config then the rest
    start_jar(*JARS[0])
    if not wait_port(8761, 90):
        fail("Eureka did not start on :8761")
    start_jar(*JARS[1])
    if not wait_port(8888, 90):
        fail("Config server did not start on :8888")

    for item in JARS[2:]:
        start_jar(*item)

    log("Waiting for backends...")
    backend_ports = [8098, 8091, 8092, 8093, 8094, 8095, 8096, 8097, 8082, 8083, 8080]
    deadline = time.time() + 180
    while time.time() < deadline:
        if all(port_open(p) for p in backend_ports):
            break
        time.sleep(2)
    for p in backend_ports:
        log(f"  {'OK' if port_open(p) else 'DOWN'} :{p}")

    start_frontend("fe-pp", 5173, "frontends/fe-pp")
    start_frontend("fe-invest", 5174, "frontends/fe-invest")
    wait_port(5173, 45)
    wait_port(5174, 45)

    start_rag()
    if wait_port(8100, 60):
        log("OK :8100 invest-rag-assistant")
    else:
        log("[warn] :8100 not open yet — see docs/inventory/invest-rag-assistant.log")
    if port_open(8101):
        log("OK :8101 llama.cpp (first chat answer may take 20-40s on CPU)")
    else:
        log("[warn] :8101 llama still starting — chat waits until http://localhost:8101/health is ok")

    elapsed = int(time.time() - started)
    log("")
    log(f"=== Ready ({elapsed}s) ===")
    log("PP site:        http://localhost:5173")
    log("PP IMS login:   http://localhost:5173  -> Connexion")
    log("  user / pass   pp-admin / PpAdmin!2026xx")
    log("Invest site:    http://localhost:5174")
    log("Invest admin:   http://localhost:5174/admin/login")
    log("  user / pass   admin / Password123!")
    log("Keycloak:       http://localhost:8081/admin   (admin / admin)")
    log("Gateway:        http://localhost:8080")
    log("RAG assistant:  http://localhost:8100/health")
    log("RAG admin UI:   http://localhost:5174/admin/rag-documents")
    log("Eureka:         http://localhost:8761")
    log("Stop:           python run.py --stop")
    log("Logs:           docs/inventory/*.log")


def setup_mode() -> str:
    """Read mode written by setup.py (docker|native)."""
    if not SETUP_MARKER.exists():
        return ""
    try:
        text = SETUP_MARKER.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""
    for line in text.splitlines():
        if line.startswith("mode="):
            return line.split("=", 1)[1].strip()
    return ""


def main() -> None:
    parser = argparse.ArgumentParser(description="Start/stop the full PFE stack")
    parser.add_argument("--stop", action="store_true", help="Stop all managed services")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--docker",
        action="store_true",
        help="Use full-stack Docker Compose (default after setup.py Docker mode)",
    )
    mode.add_argument(
        "--native",
        action="store_true",
        help="Use native processes (Java/Node) instead of Docker Compose",
    )
    args = parser.parse_args()

    saved = setup_mode()
    use_docker = args.docker or (not args.native and saved == "docker")
    if not args.docker and not args.native and not saved and which("docker"):
        # Fresh clone mistake: ran run.py before setup — still prefer Docker if present
        use_docker = True
        log("[info] No setup marker yet — Docker available; using Docker mode. Prefer: python setup.py first.")

    if use_docker:
        if args.stop:
            stop_docker()
        else:
            start_docker()
    else:
        if args.stop:
            stop_all()
        else:
            start_all()


if __name__ == "__main__":
    main()
