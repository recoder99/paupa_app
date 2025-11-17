use axum::extract::{
    State,
    Json
};
use axum::http;
use axum_macros::debug_handler;
use tower_cookies::{
    Cookies,
    Cookie,
    cookie::Expiration
};
use crate::{
    AppState, Request, User, paupa_database
};
use std::sync::Arc;


#[debug_handler]
pub async fn login(State(state) : State<Arc<AppState>>,
    cookie: Cookies,
    Json(payload) : Json<Request<User>>) -> http::StatusCode {

    
    // let auth_res = state.database.authenticate_user(payload.payload).await;
    let auth_res = paupa_database::authentication::authenticate_user(&state.db_pool, payload.payload).await;

    if auth_res.is_err(){
        println!("{}", auth_res.unwrap_err().to_string());
        println!("invalid login credential");
        return http::StatusCode::UNAUTHORIZED
    }
    
    let session_id = auth_res.unwrap();

    let token = state.csrf_instance.generate(session_id.id.clone());

    if token.is_err() {
        println!("something failed in csrf");
        return http::StatusCode::UNAUTHORIZED
    }

    let token_res = token.unwrap();

    cookie.add(Cookie::new("csrf_token", token_res.clone()));

    let csrf_cookie_builder = Cookie::build(Cookie::new("csrf_cookie", token_res.clone()))
        .http_only(true);
    
    cookie.add(csrf_cookie_builder.build());


    let session_cookie_builder= Cookie::build(Cookie::new("session_id", session_id.id))
        .http_only(true)
        .expires(Expiration::Session);

    cookie.add(session_cookie_builder.build());

    println!("User authenticated");
    http::StatusCode::OK
}