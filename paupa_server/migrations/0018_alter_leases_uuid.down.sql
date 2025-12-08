-- Add down migration script here
ALTER TABLE leases
DROP COLUMN uuid;

ALTER TABLE user_leases
DROP COLUMN uuid;

ALTER TABLE images
ALTER COLUMN s3_id DROP NOT NULL;