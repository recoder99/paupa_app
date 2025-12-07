use std::{sync::Arc, time::Duration};

use axum::{Extension, Json, extract::State, http};
use axum_macros::debug_handler;
use bigdecimal::ToPrimitive;
use uuid::Uuid;

use crate::{AppState, middleware::authentication::session::CurrentUser, structs::{ImageMetadata, PaymentRequest}};

#[debug_handler]
pub async fn create_payment_request(
    State(state) : State<Arc<AppState>>,
    Extension(current_user) : Extension<CurrentUser>,
    Json(request) : Json<PaymentRequest>
) -> http::StatusCode {

    let payment_request_query = sqlx::query!(
        "
        INSERT INTO payments (amount, method, user_lease_id)
        VALUES ($1, $2, $3) RETURNING id
        ", request.amount, request.payment_method, request.user_lease_id
    ).fetch_one(&state.db_pool).await;

    if payment_request_query.is_err() {
        println!("Error creating payment instance: {}", payment_request_query.unwrap_err());
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    let payment_request = payment_request_query.unwrap();

    for (index, url) in request.proof_of_payment.iter().enumerate() {
        let save_img_query = sqlx::query!(
            "
            INSERT INTO images(s3_id) VALUES ($1) RETURNING id;
            ", url
        ).fetch_one(&state.db_pool).await;

        if save_img_query.is_err() {
            println!("Error saving image path to database: {}", save_img_query.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
        }

        let save_img = save_img_query.unwrap();

        let proof_of_payment_query = sqlx::query!(
            "
            INSERT INTO proof_of_payment (payment_id, img_id, seq)
            VALUES ($1, $2, $3)
            ", payment_request.id, save_img.id, index.to_i32().expect("error converting usize to i32")
        ).execute(&state.db_pool).await;

        if proof_of_payment_query.is_err() {
            println!("Error creating proof of payment instance: {}", proof_of_payment_query.unwrap_err());
            return http::StatusCode::INTERNAL_SERVER_ERROR;
        }        
    }

    http::StatusCode::OK

}