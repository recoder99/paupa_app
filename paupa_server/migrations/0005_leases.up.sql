-- Add up migration script here
CREATE TABLE IF NOT EXISTS leases (
    id SERIAL PRIMARY KEY,
    name VARCHAR(500),
    price DECIMAL(12,2),
    description TEXT
);