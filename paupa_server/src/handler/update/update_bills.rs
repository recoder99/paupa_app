use core::panic;
use std::sync::Arc;

use axum::extract::State;
use bigdecimal::{BigDecimal, ToPrimitive, Zero};
use chrono::{DateTime, Months, NaiveDate, Utc};
use rust_decimal::Decimal;

use crate::AppState;

async fn update_bills(
    State(state) : State<Arc<AppState>>
) {
    let recent_bill_req = sqlx::query!(
        "
        WITH RecentBills AS (
            SELECT
                user_leases_id,
                amount,
                next_billing_period,
                is_settled,
                row_number() OVER (
                    PARTITION BY user_leases_id
                    ORDER BY next_billing_period DESC
                ) AS rn
            FROM lease_bills
        )
        SELECT rn, user_leases_id, is_settled, amount, next_billing_period FROM RecentBills WHERE rn=1;
        "
    ).fetch_all(&state.db_pool).await;

    if recent_bill_req.is_err() {
        println!("Cannot obtain bills from the database: {}", recent_bill_req.unwrap_err());
        return;
    }

    let recent_bills = recent_bill_req.unwrap();

    for bill in recent_bills {
        let now = Utc::now().date_naive();
        let next_billing_period = bill.next_billing_period.expect("");
        
        if !(next_billing_period < now) {
            continue;
        }

        let mut new_amount = BigDecimal::zero();
        let lease_req = sqlx::query!(
            "
            SELECT leases.price
            FROM leases
            INNER JOIN user_leases
            ON leases.id = user_leases.leases_id
            WHERE user_leases.id=$1
            ", bill.user_leases_id.expect("").to_i32()
        ).fetch_one(&state.db_pool).await;

        if lease_req.is_err() {
            println!("Cannot obtain bills from the database: {}", lease_req.unwrap_err());
            return;
        }

        let lease = lease_req.unwrap();

            //if bill is not settled, it should be added to the new bill
        if !bill.is_settled.expect("") {
            new_amount += bill.amount.expect("");
        }

        new_amount += lease.price.expect("");

        //settle excess payments
        let excess_payemnts_req = sqlx::query!(
        "
            SELECT amount FROM payments
            WHERE user_lease_id=$1 
            AND is_verified=true
            AND is_settled=false
            AND is_remainder=true
        ", bill.user_leases_id
        ).fetch_all(&state.db_pool).await;

        if excess_payemnts_req.is_err() {
            println!("Cannot obtain payments from the database: {}", excess_payemnts_req.unwrap_err());
            return;
        }

        let excess_payments = excess_payemnts_req.unwrap();

        if !excess_payments.is_empty() {
            for payment in excess_payments {
                new_amount -= payment.amount.expect("");
            }

            let settle_excess_req = sqlx::query!(
                "
                UPDATE payments
                SET is_settled=true
                WHERE is_remainder=true
                "
            ).execute(&state.db_pool).await;

            if settle_excess_req.is_err() {
                println!("Cannot settle excess payments from the database: {}", settle_excess_req.unwrap_err());
                return;
            }
        }

        //if the new amount is below zero due to excess payments, creates a remainder payment
        if new_amount < BigDecimal::zero() {
            let create_excess_payment = sqlx::query!(
                "
                INSERT INTO 
                payments
                (amount, is_verified, is_remainder, user_lease_id)
                VALUES ($1, $2, $3, $4);
                ",new_amount.abs(), true, true, bill.user_leases_id
            ).execute(&state.db_pool).await;

            if create_excess_payment.is_err() {
                println!("Error creating excess payment: {}", create_excess_payment.unwrap_err());
                return;
            }

            continue;
        }
        //create new bill
        let next_billing_period_new = next_billing_period.checked_add_months(Months::new(1))
            .expect("Error creating next billing period");

        let create_new_bill = sqlx::query!(
            "
            INSERT INTO lease_bills(user_leases_id, amount, is_settled, next_billing_period)
            VALUES ($1, $2, $3, $4);
            ", bill.user_leases_id,
            new_amount,
            false,
            next_billing_period_new
        ).execute(&state.db_pool).await;

        if create_new_bill.is_err() {
            println!("Error creating new bill: {}", create_new_bill.unwrap_err());
            return;
        }
    }
}