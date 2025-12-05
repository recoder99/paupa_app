use axum::{extract::State, http};
use axum_macros::debug_handler;
use crate::{AppState, structs::PaymentMethod};
use std::sync::Arc;
use axum::Json;

#[debug_handler]
pub async fn get_payment_methods(
    State(state) : State<Arc<AppState>>
) -> (http::StatusCode, Json<Vec<PaymentMethod>>) {
    let pm_query = sqlx::query_as!(
        PaymentMethod,
        "
        SELECT id, name FROM payment_method;
        "
    ).fetch_all(&state.db_pool).await;

    if pm_query.is_err() {
        println!("Error obtaining payment methods: {}", pm_query.unwrap_err());
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(Vec::new()))
    }

    (http::StatusCode::OK, Json(pm_query.unwrap()))
}