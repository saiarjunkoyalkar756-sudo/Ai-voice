-- 009_sarvam_number_pool_marketplace.up.sql
-- Adds Sarvam inventory pool columns & 'available' lifecycle state to phone_numbers,
-- updates default INR number rental price to 549.00, and indexes sellable pool DIDs.

ALTER TABLE phone_numbers DROP CONSTRAINT IF EXISTS phone_numbers_status_check;
ALTER TABLE phone_numbers ADD CONSTRAINT phone_numbers_status_check
    CHECK (status IN ('available', 'imported', 'pending_verification', 'active', 'suspended', 'released', 'purchase_failed', 'rental_past_due', 'pending'));

ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS pool_listed BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS pool_price_inr NUMERIC(12, 2) NOT NULL DEFAULT 549.00;
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS sarvam_app_id TEXT NOT NULL DEFAULT '';
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS sarvam_connection_id TEXT NOT NULL DEFAULT '';
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS purchased_by_org_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_phone_numbers_pool
    ON phone_numbers (pool_listed, status)
    WHERE org_id IS NULL;

UPDATE billing_pricing
   SET number_rental_inr = 549.00
 WHERE code = 'default' AND org_id IS NULL AND number_rental_inr = 499.00;
