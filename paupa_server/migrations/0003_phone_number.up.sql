-- Add up migration script here
CREATE TABLE IF NOT EXISTS phone_number (
    p_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id),
    phone_number VARCHAR(100)
);