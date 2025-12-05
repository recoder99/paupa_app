-- Add up migration script here
CREATE TABLE IF NOT EXISTS user_roles (
    id SERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(user_id) NOT NULL,
    role_id INTEGER REFERENCES roles(id) DEFAULT 2 NOT NULL
);
