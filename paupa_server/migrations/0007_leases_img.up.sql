-- Add up migration script here
CREATE TABLE IF NOT EXISTS leases_img (
    id SERIAL PRIMARY KEY,
    leases_id INTEGER REFERENCES leases(id),
    img_id INTEGER REFERENCES images(id),
    seq INTEGER
);