CREATE TABLE IF NOT EXISTS user_lease_request_status(
    id SERIAL PRIMARY KEY,
    name VARCHAR(50)
);

INSERT INTO user_lease_request_status(name) VALUES ('Pending');
INSERT INTO user_lease_request_status(name) VALUES ('Accepted');
INSERT INTO user_lease_request_status(name) VALUES ('Rejected');

CREATE TABLE IF NOT EXISTS user_lease_request (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(user_id) NOT NULL,
    leases_id BIGINT REFERENCES leases(id) NOT NULL,
    lease_start DATE NOT NULL,
    request_message TEXT NOT NULL,
    status_id INTEGER REFERENCES user_lease_request_status(id) DEFAULT 1 NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);