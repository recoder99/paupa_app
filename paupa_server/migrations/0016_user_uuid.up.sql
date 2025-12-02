-- Add up migration script here
ALTER TABLE users
ADD uuid UUID NOT NULL DEFAULT gen_random_uuid();