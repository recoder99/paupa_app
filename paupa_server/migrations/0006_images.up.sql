-- Add up migration script here
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS images (
    id BIGSERIAL PRIMARY KEY,
    s3_id VARCHAR(100) DEFAULT gen_random_uuid()
);