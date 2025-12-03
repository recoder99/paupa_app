-- Add up migration script here
CREATE TABLE IF NOT EXISTS lease_bills (
    id SERIAL PRIMARY KEY,
    user_leases_id BIGINT REFERENCES user_leases(id),
    amount DECIMAL(12, 2),
    is_settled BOOLEAN DEFAULT false,
    next_billing_period DATE
);