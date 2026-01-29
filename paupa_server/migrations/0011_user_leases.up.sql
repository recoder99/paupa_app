-- Add up migration script here
CREATE TABLE IF NOT EXISTS user_leases (
    id BIGSERIAL PRIMARY KEY,
    leases_id BIGINT REFERENCES leases(id) NOT NULL,
    user_id BIGINT REFERENCES users(user_id) NOT NULL,
    billing_period DATE NOT NULL,
    balance DECIMAL DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT false,
    creation_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);