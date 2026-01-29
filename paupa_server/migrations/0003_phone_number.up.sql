-- Add up migration script here
CREATE TABLE IF NOT EXISTS phone_number (
    p_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(user_id) NOT NULL,
    phone_number VARCHAR(100) NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);