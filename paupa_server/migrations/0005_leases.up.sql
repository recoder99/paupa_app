-- Add up migration script here
CREATE TABLE IF NOT EXISTS leases (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(500) NOT NULL,
    price DECIMAL(12,2) NOT NULL,
    description TEXT NOT NULL,
    lng REAL NOT NULL,
    lat REAL NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);