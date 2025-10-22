-- Add up migration script here
CREATE TABLE IF NOT EXISTS users_personal_name (
    p_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL
);