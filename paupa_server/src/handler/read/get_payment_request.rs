use std::{sync::Arc, time::Duration};

use axum::{Json, extract::State, http};
use uuid::Uuid;

use crate::{AppState, structs::{PaymentMethod, PaymentRequest, PaymentRequestInfo}};

pub async fn get_payment_request(
    State(state) : State<Arc<AppState>>
) -> (http::StatusCode, Json<Vec<PaymentRequestInfo>>) {
    let mut response : Vec<PaymentRequestInfo> = Vec::new();

    let payments_query = sqlx::query!(
        "
        SELECT payments.id, amount, payment_method.name AS payment_method, payment_status.name AS status, ref_no, users.uuid AS user_uuid, user_leases.uuid FROM payments
        INNER JOIN user_leases ON user_lease_id = user_leases.id
        INNER JOIN payment_method ON method = payment_method.id
        INNER JOIN users ON user_leases.user_id = users.user_id
        INNER JOIN payment_status ON payment_status.id = payments.status
        "
    ).fetch_all(&state.db_pool).await;

    if payments_query.is_err() {
        println!("Error fetching payment request from databse: {}", payments_query.unwrap_err());
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(response));
    }

    let payments = payments_query.unwrap();

    for payment in payments {
        let mut proof_of_payments : Vec<String> = Vec::new();

        let img_query = sqlx::query!(
            "
            SELECT s3_id FROM images 
            INNER JOIN proof_of_payment 
            ON proof_of_payment.img_id = images.id 
            WHERE proof_of_payment.payment_id=$1
            ORDER BY seq ASC;
            ", payment.id
        ).fetch_all(&state.db_pool).await;

        if img_query.is_err() {
            println!("Error fetching payment request from databse: {}", img_query.unwrap_err());
            return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(response));
        }

        for img in img_query.unwrap() {
            let presign_read_op = state.op.presign_read(&img.s3_id, Duration::from_secs(100)).await;

            if presign_read_op.is_err() {
                println!("Error fetching presign url: {}", presign_read_op.unwrap_err());
                return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(response));
            }

            proof_of_payments.push(presign_read_op.unwrap().uri().to_string());
        }

        let payment_request = PaymentRequest {
            payment_id: payment.id,
            user_lease_id: payment.uuid,
            payment_method: payment.payment_method,
            amount: payment.amount,
            ref_no: payment.ref_no,
            proof_of_payment : proof_of_payments
        };

        let prequest_info = PaymentRequestInfo {
            user_uuid: payment.user_uuid,
            payment_request: payment_request,
            status: payment.status
        };

        response.push(prequest_info);
    }

    return (http::StatusCode::OK, Json(response));
}