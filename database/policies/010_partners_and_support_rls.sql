-- Draft RLS Policies for Migration 010 (FOR REVIEW ONLY - DO NOT APPLY WITHOUT BACKUP & APPROVAL)

ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE partners FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS partners_isolation ON partners;
CREATE POLICY partners_isolation ON partners
    USING (
        current_setting('app.is_superadmin', true) = 'true'
        OR user_id = current_setting('app.current_user_id', true)
        OR org_id::text = current_setting('app.current_org_id', true)
    )
    WITH CHECK (
        current_setting('app.is_superadmin', true) = 'true'
        OR user_id = current_setting('app.current_user_id', true)
    );

ALTER TABLE partner_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_referrals FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS partner_referrals_isolation ON partner_referrals;
CREATE POLICY partner_referrals_isolation ON partner_referrals
    USING (
        current_setting('app.is_superadmin', true) = 'true'
        OR partner_id IN (
            SELECT id FROM partners WHERE user_id = current_setting('app.current_user_id', true)
        )
    );

ALTER TABLE partner_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_commissions FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS partner_commissions_isolation ON partner_commissions;
CREATE POLICY partner_commissions_isolation ON partner_commissions
    USING (
        current_setting('app.is_superadmin', true) = 'true'
        OR partner_id IN (
            SELECT id FROM partners WHERE user_id = current_setting('app.current_user_id', true)
        )
    );

ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS support_tickets_isolation ON support_tickets;
CREATE POLICY support_tickets_isolation ON support_tickets
    USING (
        current_setting('app.is_superadmin', true) = 'true'
        OR org_id::text = current_setting('app.current_org_id', true)
        OR (org_id IS NULL AND user_id = current_setting('app.current_user_id', true))
    )
    WITH CHECK (
        current_setting('app.is_superadmin', true) = 'true'
        OR org_id::text = current_setting('app.current_org_id', true)
        OR org_id IS NULL
    );
