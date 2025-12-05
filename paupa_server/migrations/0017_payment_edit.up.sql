-- Add up migration script here
ALTER TABLE proof_of_payment
ADD seq INTEGER NOT NULL;

ALTER TABLE payments
ADD ref_no VARCHAR(500) DEFAULT 'excess_payment' NOT NULL;