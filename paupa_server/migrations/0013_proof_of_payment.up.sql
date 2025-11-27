-- Add up migration script here
CREATE TABLE IF NOT EXISTS proof_of_payment (
    id SERIAL PRIMARY KEY,
    payment_id BIGINT REFERENCES payments(id),
    img_id BIGINT REFERENCES images(id)
);