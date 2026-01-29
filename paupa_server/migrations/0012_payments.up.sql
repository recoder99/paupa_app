-- Add up migration script here
CREATE TABLE IF NOT EXISTS payment_status (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

INSERT INTO payment_status(name) VALUES ('Pending');
INSERT INTO payment_status(name) VALUES ('Verified');
INSERT INTO payment_status(name) VALUES ('Remainder');
INSERT INTO payment_status(name) VALUES ('Settled');
INSERT INTO payment_status(name) VALUES ('Rejected');

CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    amount  DECIMAL(12, 2) NOT NULL,
    method BIGINT REFERENCES payment_method(id) NOT NULL,
    status INTEGER REFERENCES payment_status(id) DEFAULT 1 NOT NULL,
    user_lease_id BIGINT REFERENCES user_leases(id) NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMPTZ
);