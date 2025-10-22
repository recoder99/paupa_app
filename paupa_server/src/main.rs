use std::sync::Arc;
use axum::{
    extract::{Json, State}, routing::{get, post}, Error, Router,
    response::{AppendHeaders, IntoResponse},
    http::header::SET_COOKIE,
};

mod structs;
mod csrf_module;
mod database;


use csrf_module:: {
    Csrf,
};
use axum_macros:: {
    debug_handler
};

use serde_json::Value;
use crate::{csrf_module::Token, database::Database};

use structs::*;

struct AppState {
    csrf_instance: Csrf,
    database: Database
}


#[tokio::main]
async fn main() {
    let appstate = Arc::new(AppState {
        csrf_instance : csrf_module::Token::new(),
        database: database::Database::new().await.unwrap()
    });    

    // build our application with a single router
    let app = Router::new()
        .route("/", get(invalid_get).post(register))
        // .route("/csrfcheck", post(csrf_token_verify))
        .route("/csrf", get(csrf_token_request))
        .route("/test", post(json_test))
        .route("/login", post(login))
        .with_state(appstate);
        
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

async fn login(State(state) : State<Arc<AppState>>, Json(payload) : Json<Request<User>>) -> &'static str {
    println!("test line 66");
    let auth_res = state.database.authenticate_user(payload.payload);

    if auth_res.await.is_err(){
        return "invalid login credential"
    }
    "user authenticated"
}

async fn csrf_token_request(State(state) : State<Arc<AppState>>) -> String {
    let token = state.csrf_instance.get();
    token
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

