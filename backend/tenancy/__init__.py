"""Tenancy helpers bridging FastAPI AuthContext and PostgreSQL RLS session variables."""
from __future__ import annotations

from typing import Iterable
from fastapi import Depends, HTTPException

from auth import require_auth_context, require_superadmin  # noqa: F401
from tenancy import AuthContext, get_request_org_id, set_request_org  # noqa: F401


def require_org_context(ctx: AuthContext = Depends(require_auth_context)) -> AuthContext:
    """Require an authenticated user bound to an organization (or superadmin)."""
    if not ctx.org_id and not ctx.is_superadmin:
        raise HTTPException(status_code=403, detail="Organization context required")
    return ctx


def require_org_roles(allowed_roles: Iterable[str]):
    """FastAPI dependency enforcing organization-level RBAC."""
    allowed = {r.lower() for r in allowed_roles}

    def _dep(ctx: AuthContext = Depends(require_org_context)) -> AuthContext:
        if ctx.is_superadmin:
            return ctx
        if (ctx.role or "").lower() not in allowed:
            raise HTTPException(status_code=403, detail="Insufficient organization role")
        return ctx

    return _dep


def rls_session_statements(ctx: AuthContext) -> list[tuple[str, tuple[str, ...]]]:
    """Return parameterized SET LOCAL statements for PostgreSQL RLS enforcement."""
    org_val = str(ctx.org_id or "")
    user_val = str(ctx.user_id or "")
    super_val = "true" if ctx.is_superadmin else "false"
    return [
        ("SELECT set_config('app.current_org_id', %s, true)", (org_val,)),
        ("SELECT set_config('app.current_user_id', %s, true)", (user_val,)),
        ("SELECT set_config('app.is_superadmin', %s, true)", (super_val,)),
    ]
