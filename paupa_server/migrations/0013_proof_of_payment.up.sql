-- Add up migration script here
CREATE TABLE IF NOT EXISTS proof_of_payment (
    id BIGSERIAL PRIMARY KEY,
    payment_id BIGINT REFERENCES payments(id) NOT NULL,
    img_id BIGINT REFERENCES images(id) NOT NULL
);