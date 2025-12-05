-- Add up migration script here
CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    amount  DECIMAL(12, 2) NOT NULL,
    method BIGINT REFERENCES payment_method(id) NOT NULL,
    is_verified BOOLEAN DEFAULT false,
    is_settled BOOLEAN DEFAULT false,
    is_remainder BOOLEAN DEFAULT false,
    user_lease_id BIGINT REFERENCES user_leases(id) NOT NULL
);