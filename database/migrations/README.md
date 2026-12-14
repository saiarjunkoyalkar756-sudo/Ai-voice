# Database Migrations & Rollback Guide

## Structure
- `database/migrations/<NNN>_<name>.up.sql` — Forward migration
- `database/migrations/<NNN>_<name>.down.sql` — Paired rollback script
- `database/policies/rls_policies.sql` — PostgreSQL Row Level Security (RLS) tenant-isolation policies
- `database/migrator.py` — Migration runner tracking applied versions in `schema_migrations`

## Commands
```bash
# List paired migrations
python database/migrator.py list

# Apply all pending migrations + RLS policies
DATABASE_URL="postgresql://..." python database/migrator.py up

# Roll back the most recent migration
DATABASE_URL="postgresql://..." python database/migrator.py down --steps 1
```

After migrations 001–004 are applied, set `SAAS_STORAGE_BACKEND=supabase` in
the server environment. This enables durable CRM leads, CRM activities,
subscriptions, usage records, and plan data through the existing Supabase
client configuration.
