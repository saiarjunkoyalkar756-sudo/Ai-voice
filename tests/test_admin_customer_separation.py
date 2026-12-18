import os
import sys
import uuid

import pytest
from fastapi.testclient import TestClient

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from ui_server import app  # noqa: E402
from org_store import add_org_member, create_organization, create_user, get_user_by_email  # noqa: E402
from auth import AUTH_ADMIN_COOKIE_NAME, AUTH_COOKIE_NAME  # noqa: E402


def _make_user(email: str, password: str, *, is_superadmin: bool = False):
    existing = get_user_by_email(email)
    if existing:
        return existing
    user = create_user(
        email=email,
        password=password,
        display_name=email.split("@")[0],
        is_superadmin=is_superadmin,
    )
    create_organization(name=f"Org {email.split('@')[0]}", created_by_user_id=user["id"])
    return user


def test_admin_and_customer_cookie_and_host_isolation(monkeypatch):
    monkeypatch.setenv("DISABLE_AUTH", "false")
    client = TestClient(app)
    suffix = uuid.uuid4().hex[:8]
    cust_email = f"cust_{suffix}@example.com"
    cust_pw = "CustPass123!"
    sup_email = f"super_{suffix}@voicelyai.in"
    sup_pw = "SuperPass123!"

    # 1. Customer signup via customer host works, but public signup on admin host is 403
    r_reg_admin = client.post(
        "/api/auth/register",
        json={"email": f"bad_{suffix}@example.com", "password": cust_pw, "app_context": "admin"},
        headers={"Host": "admin.voicelyai.in"},
    )
    assert r_reg_admin.status_code == 403

    r_reg = client.post(
        "/api/auth/register",
        json={"email": cust_email, "password": cust_pw, "org_name": f"Cust Org {suffix}"},
        headers={"Host": "app.voicelyai.in"},
    )
    assert r_reg.status_code == 200
    assert AUTH_COOKIE_NAME in r_reg.cookies
    assert AUTH_ADMIN_COOKIE_NAME not in r_reg.cookies
    cust_token = r_reg.json()["access_token"]

    # 1b. Customer tries to log into admin.voicelyai.in -> 403 Forbidden, no admin cookie set
    r_cust_admin_login = client.post(
        "/api/auth/login",
        json={"email": cust_email, "password": cust_pw, "app_context": "admin"},
        headers={"Host": "admin.voicelyai.in"},
    )
    assert r_cust_admin_login.status_code == 403
    assert AUTH_ADMIN_COOKIE_NAME not in r_cust_admin_login.cookies

    # 4. Unauthenticated visitor on /admin and /crm redirects to /login?next=...
    unauth_client = TestClient(app)
    r_unauth_admin = unauth_client.get("/admin", headers={"Host": "admin.voicelyai.in"}, follow_redirects=False)
    assert r_unauth_admin.status_code == 302
    assert "/login?next=" in r_unauth_admin.headers["location"]

    r_unauth_crm = unauth_client.get("/crm", headers={"Host": "app.voicelyai.in"}, follow_redirects=False)
    assert r_unauth_crm.status_code == 302
    assert "/login?next=" in r_unauth_crm.headers["location"]

    # Dedicated admin login page vs customer login page (Google Sign-In disabled on admin login)
    r_admin_login_page = client.get("/login", headers={"Host": "admin.voicelyai.in"})
    assert r_admin_login_page.status_code == 200
    assert "Super Admin Sign In" in r_admin_login_page.text
    assert "accounts.google.com/gsi/client" not in r_admin_login_page.text

    r_admin_google = client.post(
        "/api/auth/google",
        json={"credential": "dummy", "app_context": "admin"},
        headers={"Host": "admin.voicelyai.in"},
    )
    assert r_admin_google.status_code in (401, 403, 503)

    r_cust_login_page = client.get("/login", headers={"Host": "app.voicelyai.in"})
    assert r_cust_login_page.status_code == 200
    assert "Super Admin Sign In" not in r_cust_login_page.text

    # 5. Customer calling admin APIs -> 403 Forbidden
    r_cust_admin_api = client.get(
        "/api/admin/overview",
        headers={"Authorization": f"Bearer {cust_token}", "Host": "admin.voicelyai.in"},
    )
    assert r_cust_admin_api.status_code == 403

    # 12. Customer cookie is invisible on admin.voicelyai.in (returns 401, never customer dashboard)
    r_me_admin_with_cust_cookie = client.get(
        "/api/auth/me",
        headers={"Host": "admin.voicelyai.in"},
        cookies={AUTH_COOKIE_NAME: cust_token},
    )
    assert r_me_admin_with_cust_cookie.status_code == 401

    # 2 & 7. Superadmin logs into admin.voicelyai.in -> gets voicely_admin_auth (host-only) and accesses admin APIs
    _make_user(sup_email, sup_pw, is_superadmin=True)
    r_sup_login = client.post(
        "/api/auth/login",
        json={"email": sup_email, "password": sup_pw, "app_context": "admin"},
        headers={"Host": "admin.voicelyai.in"},
    )
    assert r_sup_login.status_code == 200
    assert AUTH_ADMIN_COOKIE_NAME in r_sup_login.cookies
    sup_admin_token = r_sup_login.json()["access_token"]
    sup_admin_refresh = r_sup_login.json()["refresh_token"]

    # Set-Cookie for admin must NOT have Domain=.voicelyai.in
    set_cookie_hdr = r_sup_login.headers.get("set-cookie", "")
    assert "Domain=.voicelyai.in" not in set_cookie_hdr

    r_sup_overview = client.get(
        "/api/admin/overview",
        headers={"Host": "admin.voicelyai.in"},
        cookies={AUTH_ADMIN_COOKIE_NAME: sup_admin_token},
    )
    assert r_sup_overview.status_code == 200

    # 12b. Superadmin cookie is invisible on app.voicelyai.in; when both cookies exist, app.voicelyai.in stays customer!
    r_app_with_admin_cookie = unauth_client.get(
        "/api/auth/me",
        headers={"Host": "app.voicelyai.in"},
        cookies={AUTH_ADMIN_COOKIE_NAME: sup_admin_token},
    )
    assert r_app_with_admin_cookie.status_code == 401

    r_app_dual_tab = client.get("/api/auth/me", headers={"Host": "app.voicelyai.in"})
    assert r_app_dual_tab.status_code == 200
    assert r_app_dual_tab.json()["email"] == cust_email

    r_admin_dual_tab = client.get("/api/auth/me", headers={"Host": "admin.voicelyai.in"})
    assert r_admin_dual_tab.status_code == 200
    assert r_admin_dual_tab.json()["email"] == sup_email

    r_app_admin_route = client.get(
        "/admin",
        headers={"Host": "app.voicelyai.in", "Authorization": f"Bearer {cust_token}"},
    )
    assert r_app_admin_route.status_code == 403

    r_admin_crm_route = client.get(
        "/crm",
        headers={"Host": "admin.voicelyai.in"},
        cookies={AUTH_ADMIN_COOKIE_NAME: sup_admin_token},
        follow_redirects=False,
    )
    assert r_admin_crm_route.status_code == 307

    # 10. Refreshing admin session preserves admin scope and voicely_admin_auth cookie
    r_refresh = client.post(
        "/api/v2/auth/refresh",
        json={"refresh_token": sup_admin_refresh, "app_context": "admin"},
        headers={"Host": "admin.voicelyai.in"},
    )
    assert r_refresh.status_code == 200
    assert AUTH_ADMIN_COOKIE_NAME in r_refresh.cookies
    refreshed_admin_token = r_refresh.json()["access_token"]

    # 8 & 9. Customer logout revokes customer token; Admin logout revokes admin token independently
    r_cust_logout = client.post(
        "/api/auth/logout",
        headers={"Host": "app.voicelyai.in", "Authorization": f"Bearer {cust_token}"},
    )
    assert r_cust_logout.status_code == 200
    assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {cust_token}"}).status_code == 401
    # Admin session still works!
    assert client.get("/api/admin/overview", headers={"Host": "admin.voicelyai.in", "Authorization": f"Bearer {refreshed_admin_token}"}).status_code == 200

    r_admin_logout = client.post(
        "/api/auth/logout",
        headers={"Host": "admin.voicelyai.in", "Authorization": f"Bearer {refreshed_admin_token}"},
    )
    assert r_admin_logout.status_code == 200
    assert client.get("/api/admin/overview", headers={"Host": "admin.voicelyai.in", "Authorization": f"Bearer {refreshed_admin_token}"}).status_code == 401


def test_superadmin_logged_into_customer_app_cannot_reuse_customer_token_for_admin(monkeypatch):
    monkeypatch.setenv("DISABLE_AUTH", "false")
    client = TestClient(app)
    suffix = uuid.uuid4().hex[:8]
    sup_email = f"dual_{suffix}@voicelyai.in"
    sup_pw = "DualPass123!"
    _make_user(sup_email, sup_pw, is_superadmin=True)

    r = client.post(
        "/api/auth/login",
        json={"email": sup_email, "password": sup_pw, "app_context": "customer"},
        headers={"Host": "app.voicelyai.in"},
    )
    assert r.status_code == 200
    cust_scoped_tok = r.json()["access_token"]
    assert AUTH_COOKIE_NAME in r.cookies
    assert AUTH_ADMIN_COOKIE_NAME not in r.cookies

    # Customer-scoped token is rejected by require_superadmin
    r_adm = client.get(
        "/api/admin/overview",
        headers={"Authorization": f"Bearer {cust_scoped_tok}", "Host": "admin.voicelyai.in"},
    )
    assert r_adm.status_code == 403
