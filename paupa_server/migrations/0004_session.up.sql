-- Add up migration script here
CREATE TABLE IF NOT EXISTS session (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    session_id VARCHAR(500),
    is_active BOOLEAN,
    expires TIMESTAMPTZ
);