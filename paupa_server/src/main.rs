use std::sync::Arc;
use axum::{
    extract::{Json, State}, http::{self, header::SET_COOKIE}, response::{AppendHeaders, IntoResponse}, routing::{get, post}, Error, Router
};
use axum_extra::extract::cookie;
use serde::de::value;
use tower_cookies::{cookie::Expiration, Cookie, CookieManagerLayer, Cookies};

mod structs;
mod csrf;
mod database;


use csrf:: {
    Csrf,
};
use axum_macros:: {
    debug_handler
};

use serde_json::Value;
use crate::{database::Database};

use structs::*;

struct AppState {
    csrf_instance: Csrf,
    database: Database
}


#[tokio::main]
async fn main() {
    let appstate = Arc::new(AppState {
        csrf_instance : csrf::Csrf::new("test_key_12345".to_string()),
        database: database::Database::new().await.unwrap()
    });    

    // build our application with a single router
    let app = Router::new()
        .route("/", get(invalid_get).post(register))
        .route("/csrfcheck", get(csrf_token_check))
        // .route("/csrf", get(csrf_token_request))
        .route("/test", post(json_test))
        .route("/login", post(login))
        .with_state(appstate)
        .layer(CookieManagerLayer::new());
        
    // run our app with hyper, listening globally on port 3000
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}


async fn invalid_get() -> &'static str {
    "You're not supposed to be here. What are you doing?\nここに入るべきではない。何してるの？"
}

async fn register(State(state) : State<Arc<AppState>>,
                Json(payload) : Json<Request<CreateUser>>) -> &'static str {

    let dbquery = state.database.register(payload.payload);
    if dbquery.await.is_err() {
         return "Failed registering user";
    }
    "user successfully registered"
}

async fn login(State(state) : State<Arc<AppState>>,
    cookie: Cookies,
    Json(payload) : Json<Request<User>>) -> &'static str {

    
    let auth_res = state.database.authenticate_user(payload.payload);

    if auth_res.await.is_err(){
        return "invalid login credential"
    }
    
    let token = state.csrf_instance.generate("test_id".to_string());

    if token.is_err() {
        return "something failed in csrf";
    }

    let token_res = token.unwrap();

    cookie.add(Cookie::new("csrf_token", token_res.clone()));

    let csrf_cookie_builder = Cookie::build(Cookie::new("csrf_cookie", token_res.clone()))
        .http_only(true);
    
    cookie.add(csrf_cookie_builder.build());
    ""
}

async fn csrf_token_check(State(state) : State<Arc<AppState>>, cookie: Cookies) ->&'static str {
    let csrf_token = cookie.get("csrf_token");
    if csrf_token.is_none() {
        return "no csrf token found";
    }

    let validity = state.csrf_instance.validate(csrf_token.unwrap().value().to_string(), "test_id".to_string());
    if validity.is_err() {
        return "invalid csrf"
    }

    "csrf valid"
}

#[debug_handler]
async fn json_test(Json(payload) : Json<Value>) {
    let string_payload = payload.to_string();

    let parsed_json : Result<Request<CreateUser>, serde_json::Error> = serde_json::from_value(payload);

    if parsed_json.is_err() {
        println!("invalid json");
    }

    let res = parsed_json.unwrap();
    
    println!("username: {} password: {} csrf: {}", 
        res.payload.user_info.username, 
        res.payload.user_info.password,
        res.csrf_token);
}

