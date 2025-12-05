use std::{sync::Arc, time::Duration};

use axum::{Extension, Json, extract::State, http};
use uuid::Uuid;

use crate::{AppState, middleware::authentication::session::CurrentUser, structs::{ImageMetadata, PaymentRequest}};

pub async fn create_payment_request(
    State(state) : State<Arc<AppState>>,
    Extension(current_user) : Extension<CurrentUser>,
    Json(request) : Json<PaymentRequest>
) {
    // let create_req_query = sqlx::query!(
    //     "
    //     INSERT 
    //     "
    // )
}