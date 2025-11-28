use std::sync::Arc;
use axum::{Extension, Json, extract::State, http};
use axum_macros::debug_handler;
use serde::{Deserialize, Serialize};
use crate::{AppState, middleware::authentication::session::CurrentUser};

#[derive(Serialize, Deserialize)]
struct RespondLeaseRequest {
    user_lease_request_id : i32,
    is_accept : bool,
}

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
        SELECT leases_id, user_id, lease_start
        FROM user_lease_request
        WHERE id=$1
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

    return http::StatusCode::OK;
}