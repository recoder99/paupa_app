use std::sync::Arc;
use axum::{Extension, Json, extract::State, http};
use axum_macros::debug_handler;
use bigdecimal::ToPrimitive;
use chrono::Months;
use opendal::Execute;
use serde::{Deserialize, Serialize};
use crate::{AppState, middleware::authentication::session::CurrentUser};
use crate::structs::RespondLeaseRequest;



#[debug_handler]
pub async fn respond_lease_request(
   State(state) : State<Arc<AppState>>,
   Extension(current_user) : Extension<CurrentUser>,
   Json(payload) : Json<RespondLeaseRequest>
) -> http::StatusCode {

    //if request is rejected
    if !payload.is_accept {
        let reject_query = sqlx::query!(
            "
            UPDATE user_lease_request
            SET status_id=3
            WHERE id=$1
            ", payload.user_lease_request_id
        ).execute(&state.db_pool).await;

        if reject_query.is_err() {
            println!("Error rejecting request: {}", reject_query.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
        }
    }
    //otherwise, accept and schedule billing period
    let accept_query = sqlx::query!(
            "
            UPDATE user_lease_request
            SET status_id=2
            WHERE id=$1
            ", payload.user_lease_request_id
        ).execute(&state.db_pool).await;
    
    if accept_query.is_err() {
            println!("Error rejecting request: {}", accept_query.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    let user_lease_request = sqlx::query!(
        "
        SELECT user_lease_request.leases_id,
        user_lease_request.user_id,
        user_lease_request.lease_start,
        leases.price
        FROM user_lease_request
        INNER JOIN leases
        ON user_lease_request.leases_id = leases.id
        WHERE user_lease_request.id=$1
        ", payload.user_lease_request_id
    ).fetch_one(&state.db_pool).await;
    
    if user_lease_request.is_err() {
        println!("Error rejecting request: {}", user_lease_request.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    let user_lease_request_res = user_lease_request.unwrap();

    
    // create a new user_lease
    let create_user_lease = sqlx::query!(
        "
        INSERT INTO user_leases(leases_id, user_id, billing_period, is_active)
        VALUES ($1, $2, $3, $4)
        RETURNING id;
        ", 
        user_lease_request_res.leases_id,
        user_lease_request_res.user_id,
        user_lease_request_res.lease_start,
        true
    ).fetch_one(&state.db_pool).await;
    
    if create_user_lease.is_err() {
        println!("Error rejecting request: {}", create_user_lease.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    //Creates new bill

    let user_lease_id = create_user_lease.unwrap().id;
    let next_billing_period_new = user_lease_request_res.lease_start.checked_add_months(Months::new(1));

    let create_new_bill = sqlx::query!(
        "
        INSERT INTO lease_bills(user_leases_id, amount, next_billing_period)
        VALUES ($1, $2, $3)
        ",
        user_lease_id.to_i64(), user_lease_request_res.price, next_billing_period_new
    ).execute(&state.db_pool).await;

    if create_new_bill.is_err() {
        println!("Error creating bill: {}", create_new_bill.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    //Adds the newly created bill to user lease balance
    let balance_query = sqlx::query!(
        "
        UPDATE user_leases
        SET balance = $1
        WHERE id = $2;
        ", user_lease_request_res.price, user_lease_id
    ).execute(&state.db_pool).await;

    if balance_query.is_err() {
        println!("Error adding user balance: {}", balance_query.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }
    
    return http::StatusCode::OK;
}