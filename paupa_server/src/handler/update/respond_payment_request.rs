use std::sync::Arc;

use axum::{Json, extract::State, http};
use bigdecimal::{BigDecimal, Zero};

use crate::{AppState, structs::{PaymentMethod, RespondPaymentRequest}};

pub async fn respond_payment_request(
    State(state) : State<Arc<AppState>>,
    Json(payload) : Json<RespondPaymentRequest>
) -> http::StatusCode {
    //request payment request info 
    let payment_query = sqlx::query!(
        "
        SELECT id, amount, method, status, user_lease_id, ref_no FROM payments
        WHERE id = $1
        ", payload.payment_id
    ).fetch_one(&state.db_pool).await;

    if payment_query.is_err() {
        println!("Error obtaining payment from the database: {}", payment_query.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    let payment = payment_query.unwrap();

    if !payload.is_accept {
        let reject_payment_query = sqlx::query!(
            "
            UPDATE payments
            SET status = 5
            WHERE id =  $1
            ", payload.payment_id
        ).execute(&state.db_pool).await;

        if reject_payment_query.is_err() {
            println!("Error rejecting payment from the database: {}", reject_payment_query.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
        }
    }
    // request all bills from the specific user lease

    let bill_query = sqlx::query!(
        "SELECT id, user_leases_id, amount, is_settled, next_billing_period
        FROM lease_bills WHERE user_leases_id = $1 AND is_settled = false
        ORDER BY id ASC",
        payment.user_lease_id
    ).fetch_one(&state.db_pool).await;

    if bill_query.is_err() {
        println!("Error obtaining bills from the database: {}", bill_query.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    //settle bill against payments
    let bill = bill_query.unwrap();

    let diff = bill.amount - payment.amount;

    if diff < BigDecimal::zero() { //if the payment is more than the bill amount
        
    } else if diff > BigDecimal::zero() { // if the payment less than the bill amount

    }

    //settle the old bill
    let settle_bill_query = sqlx::query!(
        "
        UPDATE lease_bills
        SET is_settled = true
        WHERE id = $1
        ", bill.id
    ).execute(&state.db_pool).await;

    if settle_bill_query.is_err() {
        println!("Error settling bills from the database: {}", settle_bill_query.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    return http::StatusCode::OK;

}