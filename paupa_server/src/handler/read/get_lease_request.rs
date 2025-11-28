use std::sync::Arc;

use axum::extract::State;
use axum::{Extension, Json, http};
use axum_macros::debug_handler;
use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use crate::AppState;
use crate::structs::UserLeaseRequest;
use crate::{middleware::authentication::session::CurrentUser, structs::User};




#[debug_handler]
pub async fn get_lease_request(
    State(state) : State<Arc<AppState>>,
    Extension(current_user) : Extension<CurrentUser>) -> (http::StatusCode, Json<Vec<UserLeaseRequest>>) {
    let empty_lease : Vec<UserLeaseRequest> = Vec::new();

    let lease_req_query = sqlx::query_as!(
        UserLeaseRequest,
        "
        SELECT
        id,
        user_id, leases_id, 
        lease_start, request_message, 
        status_id 
        FROM user_lease_request
        "
    ).fetch_all(&state.db_pool).await;

    if lease_req_query.is_err() {
        println!("{}", lease_req_query.unwrap_err());
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty_lease));
    }
    return (http::StatusCode::OK, Json(lease_req_query.unwrap()));
}