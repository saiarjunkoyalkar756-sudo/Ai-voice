-- Durable WhatsApp session and chat tables used by the client CRM.
INSERT INTO organizations (id, name, slug, status)
VALUES ('00000000-0000-4000-8000-000000000001', 'Default Workspace', 'default', 'active')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS whatsapp_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    phone_number TEXT,
    creds_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    keys_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'connected', 'disconnected', 'expired')),
    connected_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (org_id)
);

CREATE TABLE IF NOT EXISTS whatsapp_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    whatsapp_number_id UUID NOT NULL REFERENCES whatsapp_sessions(id) ON DELETE CASCADE,
    contact_number TEXT NOT NULL,
    contact_name TEXT,
    last_message_preview TEXT,
    last_message_at TIMESTAMPTZ,
    unread_count INTEGER NOT NULL DEFAULT 0 CHECK (unread_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (whatsapp_number_id, contact_number)
);

CREATE TABLE IF NOT EXISTS whatsapp_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES whatsapp_conversations(id) ON DELETE CASCADE,
    direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'audio', 'document')),
    content TEXT,
    media_url TEXT,
    sent_by TEXT NOT NULL DEFAULT 'contact' CHECK (sent_by IN ('contact', 'assistant', 'human_agent')),
    status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'delivered', 'read', 'failed')),
    wa_message_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_whatsapp_messages_wa_id ON whatsapp_messages (wa_message_id) WHERE wa_message_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_conv_created ON whatsapp_messages (conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_whatsapp_conversations_org ON whatsapp_conversations (org_id);

ALTER TABLE whatsapp_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS whatsapp_sessions_service_all ON whatsapp_sessions;
CREATE POLICY whatsapp_sessions_service_all ON whatsapp_sessions FOR ALL TO service_role USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS whatsapp_conversations_service_all ON whatsapp_conversations;
CREATE POLICY whatsapp_conversations_service_all ON whatsapp_conversations FOR ALL TO service_role USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS whatsapp_messages_service_all ON whatsapp_messages;
CREATE POLICY whatsapp_messages_service_all ON whatsapp_messages FOR ALL TO service_role USING (true) WITH CHECK (true);
