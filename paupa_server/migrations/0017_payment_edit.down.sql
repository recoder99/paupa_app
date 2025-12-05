-- Add down migration script here
ALTER TABLE proof_of_payment
DROP COLUMN seq;

ALTER TABLE payments
DROP COLUMN ref_no;