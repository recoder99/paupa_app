use std::sync::Arc;

use axum::{Extension, Json, extract::State, http};
use axum_macros::debug_handler;
use bigdecimal::ToPrimitive;

use crate::{AppState, structs::LeaseRequest};
use crate::{middleware::authentication::session::CurrentUser};

#[debug_handler]
pub async fn create_lease_request(State(state) : State<Arc<AppState>>, 
    Extension(current_user) : Extension<CurrentUser>,
    Json(payload) : Json<LeaseRequest>) -> (http::StatusCode) {

    let lease_id = payload.leases_id.as_i64();
    let user_id = current_user.user_id.to_i64();
    let req_query = sqlx::query!(
        "
        INSERT 
        INTO user_lease_request (user_id, leases_id, lease_start, request_message)
        VALUES ($1, $2, $3, $4);
        ", 
        user_id,
        lease_id,
        payload.lease_start, 
        payload.request_message
    ).execute(&state.db_pool).await;

    if req_query.is_err() {
        println!("{}", req_query.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    return http::StatusCode::OK;
}