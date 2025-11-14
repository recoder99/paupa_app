use axum::extract::{
    State,
};
use axum::http;
use tower_cookies::{
    Cookies,
};
use crate::{
    AppState
};
use std::sync::Arc;

pub async fn logout(State(state) : State<Arc<AppState>>, cookie: Cookies) -> http::StatusCode {

    let get_session_id = cookie.get("session_id");

    {
        if get_session_id.is_none() {
            return http::StatusCode::BAD_REQUEST;
        }
    }

    let mut session_id_cookie = get_session_id.clone().unwrap();

    //queries to the database to flag session_id as not
    let logout_res = state.database.logout_user(session_id_cookie.to_string()).await;

    if logout_res.is_err() {
        println!("db either can't found the session_id or is not active");
        return http::StatusCode::INTERNAL_SERVER_ERROR;
    }
    
    session_id_cookie.set_value("logged-out");
    println!("user_logout");
    http::StatusCode::OK
}