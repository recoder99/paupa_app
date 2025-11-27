use std::sync::Arc;
use axum::{extract::{Request, State}, http::{self, StatusCode}, middleware::Next, response::Response};
use tower_cookies::Cookies;

use crate::{AppState, paupa_database::authentication::authenticate_session};


#[derive(Clone)]
pub struct CurrentUser {
    pub user_id: i32,
    pub role_id: i32,
}

pub async fn verify(State(state) : State<Arc<AppState>>, cookie: Cookies, mut request: Request, next: Next) -> Result<Response, StatusCode>
{
    let session_id = cookie.get("session_id");

    if session_id.is_none() {
        println!("no session_id in cookie");
        return Err(http::StatusCode::UNAUTHORIZED);
    }

    let session = authenticate_session(&state.db_pool, session_id.unwrap().value().to_string()).await;

    if session.is_err() {
        println!("invalid session_id");
        return Err(http::StatusCode::UNAUTHORIZED);
    }
    request.extensions_mut().insert(session.unwrap());

    let response = next.run(request).await;
    Ok(response)
}