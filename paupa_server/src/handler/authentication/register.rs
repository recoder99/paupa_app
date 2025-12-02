use axum::extract::{
    State,
    Json
};
use axum::http;
use crate::{
    AppState,
    CreateUser,
    Request, paupa_database
};
use std::sync::Arc;


pub async fn register(State(state) : State<Arc<AppState>>,
    Json(payload) : Json<Request<CreateUser>>) -> http::StatusCode {

    let dbquery = paupa_database::authentication::register(&state.db_pool, payload.payload);
    if dbquery.await.is_err() {
         return http::StatusCode::BAD_REQUEST;
    }
    http::StatusCode::OK
}