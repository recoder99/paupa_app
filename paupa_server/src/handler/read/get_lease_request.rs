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
        user_lease_request.id,
        users.uuid AS user_uuid,
        user_lease_request.leases_id, 
        user_lease_request.lease_start,
        user_lease_request.request_message, 
        user_lease_request.status_id 
        FROM user_lease_request
        INNER JOIN users on user_lease_request.user_id=users.user_id;
        "
    ).fetch_all(&state.db_pool).await;

    if lease_req_query.is_err() {
        println!("{}", lease_req_query.unwrap_err());
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty_lease));
    }
    return (http::StatusCode::OK, Json(lease_req_query.unwrap()));
}