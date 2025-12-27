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

    let accept_payment_query = sqlx::query!(
        "
        UPDATE payments
        SET status = 2
        WHERE id =  $1
        ", payload.payment_id
    ).execute(&state.db_pool).await;

    if accept_payment_query.is_err() {
        println!("Error rejecting payment from the database: {}", accept_payment_query.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }
    //subtract payment from specific user lease balance

    let settle_payment_query = sqlx::query!(
        "
        SELECT balance FROM user_leases WHERE id = $1
        ", payment.user_lease_id
    ).fetch_one(&state.db_pool).await;

    if settle_payment_query.is_err() {
        println!("Error obtaining balance with user_lease_id: {} from the database: {}", payment.user_lease_id, settle_payment_query.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    let diff = settle_payment_query.unwrap().balance - payment.amount;

    if diff <= BigDecimal::zero() {
        let settle_bill_query = sqlx::query!(
            "
            UPDATE lease_bills
            SET is_settled = true 
            WHERE is_settled = false
            AND user_leases_id = $1
            ", payment.user_lease_id).execute(&state.db_pool).await;

        if settle_bill_query.is_err() {
            println!("Error settling bills: {}", settle_bill_query.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
        }
    }

    let subtract_balance = sqlx::query!(
        "
        UPDATE user_leases
        SET balance = $1
        WHERE id = $2
        ",diff, payment.user_lease_id
    ).execute(&state.db_pool).await;

    if subtract_balance.is_err() {
        println!("Error subtracting balance: {}", subtract_balance.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    return http::StatusCode::OK;
}