-- Add up migration script here
CREATE TABLE IF NOT EXISTS session (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(user_id) NOT NULL,
    session_id VARCHAR(500) NOT NULL,
    is_active BOOLEAN NOT NULL,
    expires TIMESTAMPTZ NOT NULL
);