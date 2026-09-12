#!/usr/bin/env python3
"""Ensure documented portal admin users exist in Keycloak (Docker or local).

REQUIRED for login after a fresh Keycloak import — do not remove this file.
`run.py` calls it automatically after the stack is up.

Realm JSON imports mainly ship service accounts. This script creates:
  PP-REALM:          pp-admin / PpAdmin!2026xx  (role ADMIN)
  INVESTMENT-REALM:  admin    / Password123!   (role ADMIN)

Also aligns BFF / S2S client secrets and redirect URIs (realm exports often mask secrets).

Idempotent: creates or resets password + ADMIN role when missing.
"""
from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

KC_URL = os.environ.get("KEYCLOAK_URL", "http://localhost:8081").rstrip("/")
ADMIN_USER = os.environ.get("KEYCLOAK_ADMIN", "admin")
ADMIN_PASS = os.environ.get("KEYCLOAK_ADMIN_PASSWORD", "admin")

USERS = [
    {
        "realm": "PP-REALM",
        "username": "pp-admin",
        "password": "PpAdmin!2026xx",
        "email": "admin@micepp.gov.ma",
        "firstName": "Admin",
        "lastName": "MICEPP",
        "roles": ["ADMIN"],
    },
    {
        "realm": "INVESTMENT-REALM",
        "username": "admin",
        "password": "Password123!",
        "email": "admin@invest.local",
        "firstName": "Admin",
        "lastName": "Invest",
        "roles": ["ADMIN"],
    },
]

# Realm exports mask secrets as ********** → Keycloak generates random ones.
# Keep confidential clients aligned with application.yml (BFF + CMS S2S).
BFF_CLIENT_SECRETS = [
    {
        "realm": "INVESTMENT-REALM",
        "clientId": "investment-bff",
        "secret": "investment-bff-secret-change-me",
        "redirectUris": [
            "http://localhost:5174/invest/login/oauth2/code/keycloak",
            "http://127.0.0.1:5174/invest/login/oauth2/code/keycloak",
            "http://localhost:8080/invest/login/oauth2/code/keycloak",
            "http://127.0.0.1:8080/invest/login/oauth2/code/keycloak",
            "http://localhost:8083/login/oauth2/code/keycloak",
            "http://127.0.0.1:8083/login/oauth2/code/keycloak",
        ],
    },
    {
        "realm": "INVESTMENT-REALM",
        "clientId": "invest-cms-s2s",
        "secret": "invest-cms-s2s-secret-change-me",
        "redirectUris": [],
    },
    {
        "realm": "PP-REALM",
        "clientId": "pp-bff",
        "secret": "pp-bff-secret-change-me",
        "redirectUris": [
            "http://localhost:5173/pp/login/oauth2/code/keycloak",
            "http://127.0.0.1:5173/pp/login/oauth2/code/keycloak",
            "http://localhost:8080/pp/login/oauth2/code/keycloak",
            "http://127.0.0.1:8080/pp/login/oauth2/code/keycloak",
            "http://localhost:8082/login/oauth2/code/keycloak",
            "http://127.0.0.1:8082/login/oauth2/code/keycloak",
        ],
    },
    {
        "realm": "PP-REALM",
        "clientId": "pp-admin-s2s",
        "secret": "pp-admin-s2s-secret-change-me",
        "redirectUris": [],
    },
]


def http_json(method: str, url: str, data=None, token: str | None = None, form: bool = False):
    headers = {}
    body = None
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if data is not None:
        if form:
            body = urllib.parse.urlencode(data).encode()
            headers["Content-Type"] = "application/x-www-form-urlencoded"
        else:
            body = json.dumps(data).encode()
            headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read()
            if not raw:
                return resp.status, None
            ctype = resp.headers.get("Content-Type", "")
            if "json" in ctype:
                return resp.status, json.loads(raw.decode())
            return resp.status, raw.decode(errors="replace")
    except urllib.error.HTTPError as e:
        raw = e.read().decode(errors="replace")
        try:
            payload = json.loads(raw) if raw else None
        except json.JSONDecodeError:
            payload = raw
        return e.code, payload


def wait_keycloak(seconds: int = 180) -> None:
    deadline = time.time() + seconds
    while time.time() < deadline:
        try:
            code, _ = http_json("GET", f"{KC_URL}/realms/master")
            if code == 200:
                return
        except Exception:
            pass
        time.sleep(3)
    raise SystemExit(f"Keycloak not ready at {KC_URL}")


def master_token() -> str:
    code, data = http_json(
        "POST",
        f"{KC_URL}/realms/master/protocol/openid-connect/token",
        {
            "client_id": "admin-cli",
            "username": ADMIN_USER,
            "password": ADMIN_PASS,
            "grant_type": "password",
        },
        form=True,
    )
    if code != 200 or not isinstance(data, dict) or "access_token" not in data:
        raise SystemExit(f"Cannot get Keycloak master token ({code}): {data}")
    return data["access_token"]


def find_user_id(token: str, realm: str, username: str) -> str | None:
    q = urllib.parse.urlencode({"username": username, "exact": "true"})
    code, data = http_json(
        "GET", f"{KC_URL}/admin/realms/{realm}/users?{q}", token=token
    )
    if code != 200 or not isinstance(data, list) or not data:
        return None
    return data[0].get("id")


def _set_password(token: str, realm: str, uid: str, password: str) -> tuple[int, object]:
    return http_json(
        "PUT",
        f"{KC_URL}/admin/realms/{realm}/users/{uid}/reset-password",
        {"type": "password", "value": password, "temporary": False},
        token=token,
    )


def _with_password_history_disabled(token: str, realm: str, fn):
    """Run fn() after temporarily removing passwordHistory(...) from realm policy."""
    code, realm_obj = http_json("GET", f"{KC_URL}/admin/realms/{realm}", token=token)
    if code != 200 or not isinstance(realm_obj, dict):
        return fn()
    policy = realm_obj.get("passwordPolicy") or ""
    parts = [
        p.strip()
        for p in policy.split(" and ")
        if p.strip() and not p.strip().startswith("passwordHistory")
    ]
    new_policy = " and ".join(parts)
    if new_policy == policy:
        return fn()
    realm_obj["passwordPolicy"] = new_policy or None
    http_json("PUT", f"{KC_URL}/admin/realms/{realm}", realm_obj, token=token)
    try:
        return fn()
    finally:
        code2, realm_now = http_json("GET", f"{KC_URL}/admin/realms/{realm}", token=token)
        if code2 == 200 and isinstance(realm_now, dict):
            realm_now["passwordPolicy"] = policy
            http_json("PUT", f"{KC_URL}/admin/realms/{realm}", realm_now, token=token)


def ensure_user(token: str, spec: dict) -> None:
    realm = spec["realm"]
    username = spec["username"]
    uid = find_user_id(token, realm, username)
    if not uid:
        code, _ = http_json(
            "POST",
            f"{KC_URL}/admin/realms/{realm}/users",
            {
                "username": username,
                "enabled": True,
                "emailVerified": True,
                "email": spec["email"],
                "firstName": spec["firstName"],
                "lastName": spec["lastName"],
            },
            token=token,
        )
        if code not in (201, 204):
            # 409 = already exists race
            if code != 409:
                raise SystemExit(f"Create {realm}/{username} failed ({code})")
        uid = find_user_id(token, realm, username)
        if not uid:
            raise SystemExit(f"User {realm}/{username} not found after create")
        print(f"[OK] created {realm}/{username}")
    else:
        print(f"[OK] exists  {realm}/{username}")

    code, body = _set_password(token, realm, uid, spec["password"])
    if code not in (204, 200):
        err = ""
        if isinstance(body, dict):
            err = str(body.get("error") or body.get("error_description") or "")
        if "passwordHistory" in err or "password history" in err.lower() or code == 400:
            code, body = _with_password_history_disabled(
                token, realm, lambda: _set_password(token, realm, uid, spec["password"])
            )
        if code not in (204, 200):
            print(f"[WARN] set password {realm}/{username} -> {code} {body}")
        else:
            print(f"[OK] password set {realm}/{username} (history bypass)")
    else:
        print(f"[OK] password set {realm}/{username}")

    # Clear required actions / ensure enabled
    code, user = http_json(
        "GET", f"{KC_URL}/admin/realms/{realm}/users/{uid}", token=token
    )
    if code == 200 and isinstance(user, dict):
        user["enabled"] = True
        user["emailVerified"] = True
        user["requiredActions"] = []
        http_json("PUT", f"{KC_URL}/admin/realms/{realm}/users/{uid}", user, token=token)

    # Assign realm roles
    code, roles = http_json(
        "GET", f"{KC_URL}/admin/realms/{realm}/roles", token=token
    )
    if code != 200 or not isinstance(roles, list):
        raise SystemExit(f"List roles {realm} failed ({code})")
    by_name = {r["name"]: r for r in roles}
    wanted = []
    for name in spec["roles"]:
        if name not in by_name:
            raise SystemExit(f"Role {name} missing in {realm}")
        wanted.append({"id": by_name[name]["id"], "name": name})
    code, _ = http_json(
        "POST",
        f"{KC_URL}/admin/realms/{realm}/users/{uid}/role-mappings/realm",
        wanted,
        token=token,
    )
    if code not in (204, 200, 409):
        print(f"[WARN] assign roles {realm}/{username} -> {code}")
    else:
        print(f"[OK] roles {realm}/{username} → {spec['roles']}")


def ensure_bff_client_secret(token: str, spec: dict) -> None:
    realm = spec["realm"]
    client_id = spec["clientId"]
    secret = spec["secret"]
    q = urllib.parse.urlencode({"clientId": client_id})
    code, clients = http_json(
        "GET", f"{KC_URL}/admin/realms/{realm}/clients?{q}", token=token
    )
    if code != 200 or not isinstance(clients, list) or not clients:
        print(f"[WARN] client missing {realm}/{client_id}")
        return
    cid = clients[0]["id"]
    code, client = http_json(
        "GET", f"{KC_URL}/admin/realms/{realm}/clients/{cid}", token=token
    )
    if code != 200 or not isinstance(client, dict):
        print(f"[WARN] cannot load {realm}/{client_id}")
        return
    code, cur = http_json(
        "GET", f"{KC_URL}/admin/realms/{realm}/clients/{cid}/client-secret", token=token
    )
    current = (cur or {}).get("value") if isinstance(cur, dict) else None
    uris = set(client.get("redirectUris") or [])
    uris.update(spec.get("redirectUris") or [])
    needs = current != secret or uris != set(client.get("redirectUris") or [])
    if not needs:
        print(f"[OK] client secret {realm}/{client_id}")
        return
    client["secret"] = secret
    client["publicClient"] = False
    # S2S clients (no redirect URIs) stay client-credentials only
    if spec.get("redirectUris"):
        client["standardFlowEnabled"] = True
        client["redirectUris"] = sorted(uris)
    else:
        client["serviceAccountsEnabled"] = True
        client["standardFlowEnabled"] = False
        client["directAccessGrantsEnabled"] = False
    code, _ = http_json(
        "PUT", f"{KC_URL}/admin/realms/{realm}/clients/{cid}", client, token=token
    )
    code2, cur2 = http_json(
        "GET", f"{KC_URL}/admin/realms/{realm}/clients/{cid}/client-secret", token=token
    )
    ok = isinstance(cur2, dict) and cur2.get("value") == secret and code in (204, 200)
    print(f"[{'OK' if ok else 'WARN'}] synced client secret {realm}/{client_id}")


def main() -> int:
    print(f"Seeding Keycloak users at {KC_URL}")
    wait_keycloak()
    token = master_token()
    for spec in BFF_CLIENT_SECRETS:
        ensure_bff_client_secret(token, spec)
    for spec in USERS:
        ensure_user(token, spec)
    print("Done.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
