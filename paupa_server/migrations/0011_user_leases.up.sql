-- Add up migration script here
CREATE TABLE IF NOT EXISTS user_leases (
    id SERIAL PRIMARY KEY,
    leases_id BIGINT REFERENCES leases(id),
    user_id BIGINT REFERENCES users(user_id),
    billing_period DATE,
    is_accepted BOOLEAN DEFAULT false
);