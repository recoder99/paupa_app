use axum::extract::{
    State,
};
use axum::{Extension, http};
use sqlx::query;
use tower_cookies::{
    Cookies,
};
use crate::middleware::authentication::session::CurrentUser;
use crate::{
    AppState
};
use std::sync::Arc;

pub async fn logout(State(state) : State<Arc<AppState>>, Extension(current_user) : Extension<CurrentUser> ,cookie: Cookies) -> http::StatusCode {

    println!("test logout handler");
    let get_session_id = cookie.get("session_id");
    {
        if get_session_id.is_none() {
            return http::StatusCode::BAD_REQUEST;
        }
    }

    let session_id_cookie = get_session_id.unwrap();

    let logout_query = sqlx::query!(
            "
            UPDATE session
            SET is_active = false
            WHERE session_id = $1;
            ", session_id_cookie.value()).execute(&state.db_pool).await;
    
    if logout_query.is_err() {
        println!("Error: unable to disable session from the database");
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }

    return http::StatusCode::OK
}