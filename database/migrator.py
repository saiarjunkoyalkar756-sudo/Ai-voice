"""Reversible SQL migration & RLS runner for Voicely."""
from __future__ import annotations

import argparse
import os
import pathlib
import re
from typing import Iterable


MIGRATIONS_DIR = pathlib.Path(__file__).resolve().parent / "migrations"
POLICIES_DIR = pathlib.Path(__file__).resolve().parent / "policies"


def discover_migrations(migrations_dir: pathlib.Path = MIGRATIONS_DIR) -> list[tuple[str, pathlib.Path, pathlib.Path]]:
    """Return sorted list of (version, up_path, down_path) tuples and verify pairs exist."""
    ups: dict[str, pathlib.Path] = {}
    downs: dict[str, pathlib.Path] = {}
    for p in sorted(migrations_dir.iterdir()):
        if not p.is_file():
            continue
        m_up = re.match(r"^(\d+_.+)\.up\.sql$", p.name)
        m_dn = re.match(r"^(\d+_.+)\.down\.sql$", p.name)
        if m_up:
            ups[m_up.group(1)] = p
        elif m_dn:
            downs[m_dn.group(1)] = p

    missing_downs = sorted(set(ups) - set(downs))
    missing_ups = sorted(set(downs) - set(ups))
    if missing_downs or missing_ups:
        raise RuntimeError(
            f"Unpaired migrations: missing_down={missing_downs}, missing_up={missing_ups}"
        )
    return [(ver, ups[ver], downs[ver]) for ver in sorted(ups)]


def _connect(dsn: str):
    import psycopg2  # type: ignore
    return psycopg2.connect(dsn)


def _guard_migration_target(dsn: str) -> None:
    from backend.supabase_store import assert_safe_for_migrations

    assert_safe_for_migrations(database_url=dsn)


def apply_up(dsn: str, target_steps: int | None = None, apply_rls: bool = True) -> list[str]:
    """Apply pending up migrations and optionally apply RLS policies."""
    _guard_migration_target(dsn)
    migrations = discover_migrations()
    applied_now: list[str] = []
    with _connect(dsn) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS schema_migrations (
                    version    TEXT PRIMARY KEY,
                    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
                """
            )
            cur.execute("SELECT version FROM schema_migrations")
            existing = {row[0] for row in cur.fetchall()}

            for ver, up_path, _ in migrations:
                if ver in existing:
                    continue
                cur.execute(up_path.read_text(encoding="utf-8"))
                cur.execute("INSERT INTO schema_migrations (version) VALUES (%s)", (ver,))
                applied_now.append(ver)
                if target_steps and len(applied_now) >= target_steps:
                    break

            if apply_rls:
                rls_file = POLICIES_DIR / "rls_policies.sql"
                if rls_file.exists():
                    cur.execute(rls_file.read_text(encoding="utf-8"))
        conn.commit()
    return applied_now


def apply_down(dsn: str, steps: int = 1) -> list[str]:
    """Roll back the last N applied migrations in reverse order."""
    _guard_migration_target(dsn)
    migrations = {ver: down for ver, _, down in discover_migrations()}
    rolled_back: list[str] = []
    with _connect(dsn) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT version FROM schema_migrations ORDER BY version DESC LIMIT %s",
                (steps,),
            )
            versions: Iterable[tuple[str]] = cur.fetchall()
            for (ver,) in versions:
                down_path = migrations.get(ver)
                if not down_path:
                    raise RuntimeError(f"Missing down migration for {ver}")
                cur.execute(down_path.read_text(encoding="utf-8"))
                cur.execute("DELETE FROM schema_migrations WHERE version = %s", (ver,))
                rolled_back.append(ver)
        conn.commit()
    return rolled_back


def main() -> None:
    parser = argparse.ArgumentParser(description="Voicely database migration runner")
    parser.add_argument("action", choices=["list", "up", "down"])
    parser.add_argument("--steps", type=int, default=1)
    env_name = os.environ.get("ENVIRONMENT", "").strip().lower()
    default_dsn = os.environ.get("STAGING_DATABASE_URL", "") if env_name == "staging" else os.environ.get("DATABASE_URL", "")
    parser.add_argument("--dsn", default=default_dsn)
    args = parser.parse_args()

    if args.action == "list":
        for ver, up, dn in discover_migrations():
            print(f"{ver}: up={up.name}, down={dn.name}")
        return
    if not args.dsn:
        var_name = "STAGING_DATABASE_URL" if env_name == "staging" else "DATABASE_URL"
        raise SystemExit(f"{var_name} or --dsn is required for up/down")
    if args.action == "up":
        res = apply_up(args.dsn, target_steps=args.steps if args.steps > 1 else None)
        print("APPLIED:", res)
    elif args.action == "down":
        res = apply_down(args.dsn, steps=args.steps)
        print("ROLLED_BACK:", res)


if __name__ == "__main__":
    main()
