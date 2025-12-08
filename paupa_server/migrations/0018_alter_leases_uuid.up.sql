-- Add up migration script here
ALTER TABLE leases
ADD uuid UUID NOT NULL DEFAULT gen_random_uuid();

ALTER TABLE user_leases
ADD uuid UUID NOT NULL DEFAULT gen_random_uuid();

ALTER TABLE images
ALTER COLUMN s3_id SET NOT NULL;