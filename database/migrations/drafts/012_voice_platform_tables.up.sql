-- Draft migration: voice platform tables (NOT applied; requires operator approval)
-- Requires: migrations 001-011 applied first.

CREATE TABLE IF NOT EXISTS voice_provider_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    provider_name TEXT NOT NULL,
    provider_type TEXT NOT NULL CHECK (provider_type IN ('stt', 'tts', 'voice_clone', 'llm')),
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (org_id, provider_name, provider_type)
);

CREATE TABLE IF NOT EXISTS voice_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    provider TEXT NOT NULL,
    provider_voice_id TEXT,
    voice_type TEXT NOT NULL DEFAULT 'standard' CHECK (voice_type IN ('standard', 'cloned', 'designed')),
    clone_type TEXT CHECK (clone_type IN ('instant', 'professional', 'local', NULL)),
    language TEXT NOT NULL DEFAULT 'en',
    accent TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'deleted')),
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'failed', 'not_required')),
    consent_record_id UUID,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS voice_consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID,
    consent_text TEXT NOT NULL,
    consent_version TEXT NOT NULL,
    consent_given_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    consent_revoked_at TIMESTAMPTZ,
    ip_address TEXT,
    user_agent TEXT
);

CREATE TABLE IF NOT EXISTS voice_agent_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    voice_profile_id UUID NOT NULL REFERENCES voice_profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (org_id, agent_id)
);

CREATE TABLE IF NOT EXISTS provider_usage_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    provider_type TEXT NOT NULL,
    units INTEGER NOT NULL DEFAULT 0,
    latency_ms INTEGER,
    cost_estimate NUMERIC(12,6),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS provider_health_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT NOT NULL,
    provider_type TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('healthy', 'unhealthy', 'unknown')),
    latency_ms INTEGER,
    error_message TEXT,
    checked_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS provider_credential_metadata (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    key_masked TEXT,
    last_tested_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'unconfigured' CHECK (status IN ('unconfigured', 'configured', 'healthy', 'unhealthy')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS voice_clone_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    voice_profile_id UUID REFERENCES voice_profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL CHECK (action IN ('create', 'verify', 'preview', 'assign', 'revoke', 'delete')),
    actor TEXT NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_voice_profiles_org ON voice_profiles (org_id);
CREATE INDEX IF NOT EXISTS idx_voice_profiles_provider ON voice_profiles (provider);
CREATE INDEX IF NOT EXISTS idx_voice_profiles_status ON voice_profiles (status);
CREATE INDEX IF NOT EXISTS idx_provider_usage_org ON provider_usage_events (org_id);
CREATE INDEX IF NOT EXISTS idx_provider_usage_provider ON provider_usage_events (provider);
CREATE INDEX IF NOT EXISTS idx_voice_clone_audit_org ON voice_clone_audit_logs (org_id);

-- RLS (enable + tenant isolation policies matching database/policies/rls_policies.sql)
ALTER TABLE voice_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_agent_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_clone_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_provider_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_credential_metadata ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_policy ON voice_profiles;
CREATE POLICY tenant_isolation_policy ON voice_profiles FOR ALL
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_policy ON voice_consent_records;
CREATE POLICY tenant_isolation_policy ON voice_consent_records FOR ALL
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_policy ON voice_agent_assignments;
CREATE POLICY tenant_isolation_policy ON voice_agent_assignments FOR ALL
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_policy ON voice_clone_audit_logs;
CREATE POLICY tenant_isolation_policy ON voice_clone_audit_logs FOR ALL
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_policy ON voice_provider_configs;
CREATE POLICY tenant_isolation_policy ON voice_provider_configs FOR ALL
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_policy ON provider_usage_events;
CREATE POLICY tenant_isolation_policy ON provider_usage_events FOR ALL
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_policy ON provider_credential_metadata;
CREATE POLICY tenant_isolation_policy ON provider_credential_metadata FOR ALL
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid)
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);
