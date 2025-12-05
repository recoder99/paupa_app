-- Add up migration script here
CREATE TABLE IF NOT EXISTS payment_method (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL
);
INSERT INTO payment_method(name) VALUES ('Cash');
INSERT INTO payment_method(name) VALUES ('Bank Transfer');
INSERT INTO payment_method(name) VALUES ('Gcash');
INSERT INTO payment_method(name) VALUES ('PayMaya');
