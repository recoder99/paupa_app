-- Add down migration script here
ALTER TABLE leases
DROP COLUMN uuid;

ALTER TABLE user_leases
DROP COLUMN uuid;

ALTER TABLE images
ALTER COLUMN s3_id DROP NOT NULL;

ALTER TABLE payments
ALTER COLUMN is_settled DROP NOT NULL;

ALTER TABLE payments
ALTER COLUMN is_verified DROP NOT NULL;

ALTER TABLE payments
ALTER COLUMN is_remainder DROP NOT NULL;