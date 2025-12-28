use core::panic;
use std::sync::Arc;

use axum::{extract::State, http};
use bigdecimal::{BigDecimal, ToPrimitive, Zero};
use chrono::{DateTime, Months, NaiveDate, Utc};
use rust_decimal::Decimal;

use crate::AppState;

//NOTE: this handler is a computationally expensive process. only use it atleast once a day
pub async fn update_bills(
    State(state) : State<Arc<AppState>>
) -> http::StatusCode {
    let recent_bill_req = sqlx::query!(
        "
        WITH RecentBills AS (
            SELECT
                id,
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
        SELECT id, rn, user_leases_id, is_settled, amount, next_billing_period FROM RecentBills WHERE rn=1;
        "
    ).fetch_all(&state.db_pool).await;

    if recent_bill_req.is_err() {
        println!("Cannot obtain bills from the database: {}", recent_bill_req.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    let recent_bills = recent_bill_req.unwrap();

    for bill in recent_bills {
        let now = Utc::now().date_naive();
        let next_billing_period = bill.next_billing_period;
        
        if !(next_billing_period < now) {
            continue;
        }

        let user_lease_query = sqlx::query!(
            "
            SELECT id, leases_id, balance FROM user_leases
            WHERE id = $1
            ", bill.user_leases_id
        ).fetch_one(&state.db_pool).await;

        if user_lease_query.is_err() {
            println!("Error obtaining user lease: {}", user_lease_query.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
        }

        let user_lease = user_lease_query.unwrap();
        let mut new_balance = BigDecimal::zero();

        if !bill.is_settled {
            //settle the old bill regardless if it is paid or not
            let settle_bill_query = sqlx::query!(
                "
                UPDATE lease_bills
                SET is_settled = true
                WHERE id=$1
                ", bill.id
            ).execute(&state.db_pool).await;

            if settle_bill_query.is_err() {
                println!("Error settling lease bill: {}", settle_bill_query.unwrap_err());
                return http::StatusCode::INTERNAL_SERVER_ERROR;
            }

            //incur interest with respect to current balance if enabled (nothing for now)
        }

        //query lease price
        let price_query = sqlx::query!(
            "
            SELECT price FROM leases WHERE id = $1
            ", user_lease.leases_id
        ).fetch_one(&state.db_pool).await;

        if price_query.is_err() {
            println!("Error obtaining price from the database: {}", price_query.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
        }

        new_balance += user_lease.balance + price_query.unwrap().price;

        //create a new bill
        let create_new_bill = sqlx::query!(
            "
            INSERT INTO lease_bills(user_leases_id, amount, next_billing_period)
            VALUES ($1, $2, $3)
            ", bill.user_leases_id, new_balance, bill.next_billing_period.checked_add_months(Months::new(1)) 
        ).execute(&state.db_pool).await;

        if create_new_bill.is_err() {
            println!("Error creating bill: {}", create_new_bill.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
        }

        //update user lease balance
        let new_balance_query = sqlx::query!(
            "
            UPDATE user_leases
            SET balance = $1
            WHERE id = $2
            ", new_balance, bill.user_leases_id
        ).execute(&state.db_pool).await;

        if new_balance_query.is_err() {
            println!("Error updating user lease balance: {}", new_balance_query.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
        }
    }

    http::StatusCode::OK
}