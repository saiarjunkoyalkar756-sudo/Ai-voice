-- 008_platform_security_and_saas_parity.up.sql
-- Adds lead_id to billing_call_charges, persistent api_keys, kb_documents, org_impersonations, emergency_kill_switches, and ensures org_id indexes.

ALTER TABLE billing_call_charges ADD COLUMN IF NOT EXISTS lead_id TEXT;
CREATE INDEX IF NOT EXISTS idx_billing_call_charges_org_lead ON billing_call_charges (org_id, lead_id);

CREATE TABLE IF NOT EXISTS api_keys (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    prefix      TEXT NOT NULL,
    key_hash    TEXT UNIQUE NOT NULL,
    scopes      JSONB NOT NULL DEFAULT '["leads:write","calls:write","read:basic"]'::jsonb,
    ip_allowlist JSONB NOT NULL DEFAULT '[]'::jsonb,
    expires_at  TIMESTAMPTZ,
    last_used_at TIMESTAMPTZ,
    revoked     BOOLEAN NOT NULL DEFAULT FALSE,
    created_by  TEXT NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kb_documents (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    agent_id       UUID,
    title          TEXT NOT NULL,
    source_type    TEXT NOT NULL CHECK (source_type IN ('pdf', 'docx', 'txt', 'csv', 'url')),
    source_uri     TEXT NOT NULL DEFAULT '',
    storage_key    TEXT NOT NULL DEFAULT '',
    file_size_bytes BIGINT NOT NULL DEFAULT 0,
    status         TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'indexed', 'failed', 'archived')),
    chunk_count    INTEGER NOT NULL DEFAULT 0,
    chunks_json    JSONB NOT NULL DEFAULT '[]'::jsonb,
    error_message  TEXT NOT NULL DEFAULT '',
    created_by     TEXT NOT NULL DEFAULT '',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS org_impersonations (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    admin_user_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    admin_email    TEXT NOT NULL,
    reason         TEXT NOT NULL DEFAULT '',
    expires_at     TIMESTAMPTZ NOT NULL,
    revoked_at     TIMESTAMPTZ,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS emergency_kill_switches (
    scope          TEXT PRIMARY KEY,
    outbound_disabled BOOLEAN NOT NULL DEFAULT FALSE,
    reason         TEXT NOT NULL DEFAULT '',
    updated_by     TEXT NOT NULL DEFAULT '',
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_keys_org_revoked ON api_keys (org_id, revoked);
CREATE INDEX IF NOT EXISTS idx_kb_documents_org_agent ON kb_documents (org_id, agent_id, status);
CREATE INDEX IF NOT EXISTS idx_org_impersonations_org ON org_impersonations (org_id, expires_at);
