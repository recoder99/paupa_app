use std::sync::Arc;

use axum::{extract::{Request, State}, http::{self, HeaderMap, StatusCode, header}, response::Response};
use tower_cookies::Cookies;

use crate::AppState;

pub async fn verify_csrf(State(state) : State<Arc<AppState>>,
  cookie: Cookies,
  headers: HeaderMap,
  request: Request,
  next: axum::middleware::Next) -> Result<Response, StatusCode> {

    //extract session_id
    let session_id = cookie.get("session_id").expect("session_id should be already validated");

    let csrf_token = headers.get("X-CSRF-TOKEN");

    if csrf_token.is_none()
    {
        return Err(http::StatusCode::UNAUTHORIZED);
    }

    let token = csrf_token.unwrap().to_str().unwrap().to_string();
    let csrf_validate = state.csrf_instance.validate(token, session_id.to_string());

    if csrf_validate.is_err() {
        return Err(http::StatusCode::UNAUTHORIZED);
    }
    
    let response = next.run(request).await;

    Ok(response)
}