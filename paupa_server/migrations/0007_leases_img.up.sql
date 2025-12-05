-- Add up migration script here
CREATE TABLE IF NOT EXISTS leases_img (
    id BIGSERIAL PRIMARY KEY,
    leases_id BIGINT REFERENCES leases(id) NOT NULL,
    img_id BIGINT REFERENCES images(id) NOT NULL,
    seq BIGINT NOT NULL
);