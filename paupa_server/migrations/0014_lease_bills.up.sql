-- Add up migration script here
CREATE TABLE IF NOT EXISTS lease_bills (
    id BIGSERIAL PRIMARY KEY,
    user_leases_id BIGINT REFERENCES user_leases(id) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    is_settled BOOLEAN DEFAULT false NOT NULL,
    next_billing_period DATE NOT NULL
);