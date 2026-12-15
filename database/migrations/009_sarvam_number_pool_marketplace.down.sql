-- 009_sarvam_number_pool_marketplace.down.sql
DROP INDEX IF EXISTS idx_phone_numbers_pool;

ALTER TABLE phone_numbers DROP COLUMN IF EXISTS purchased_by_org_at;
ALTER TABLE phone_numbers DROP COLUMN IF EXISTS sarvam_connection_id;
ALTER TABLE phone_numbers DROP COLUMN IF EXISTS sarvam_app_id;
ALTER TABLE phone_numbers DROP COLUMN IF EXISTS pool_price_inr;
ALTER TABLE phone_numbers DROP COLUMN IF EXISTS pool_listed;

UPDATE phone_numbers SET status = 'released' WHERE status = 'available';

ALTER TABLE phone_numbers DROP CONSTRAINT IF EXISTS phone_numbers_status_check;
ALTER TABLE phone_numbers ADD CONSTRAINT phone_numbers_status_check
    CHECK (status IN ('imported', 'pending_verification', 'active', 'suspended', 'released', 'purchase_failed', 'rental_past_due', 'pending'));
