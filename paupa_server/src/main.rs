use std::{os::linux::raw::stat, sync::Arc, time::Duration};
use axum::{
    extract::{Json, State}, http::{self, HeaderValue}, routing::{get, post}, Router
};

use opendal::{
    Operator, raw::Access, services::S3
};

use http::{
    Method,
    header::{
        CONTENT_TYPE, COOKIE,
        SET_COOKIE
    }
};
use tower_cookies::{cookie::{Expiration}, Cookie, CookieManagerLayer, Cookies};
use tower::ServiceBuilder;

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
use tower_http::cors::{Any, CorsLayer};
use crate::{database::Database};

use structs::*;

struct AppState {
    csrf_instance: Csrf,
    database: Database,
    op: Operator
}


#[tokio::main]
async fn main() {
    

    let builder = S3::default()
        .endpoint("http://localhost:3900")
        .region("garage")
        .bucket("paupa-bucket")
        .access_key_id("GK8eafcc951505f6b7c44ed498")
        .secret_access_key("3601dac322878a1ce060c577e1b69d7cb3a0e89a1d2250ccb50bb86baba8190e");

    let op = Operator::new(builder);
    if op.is_err() {
        println!("error in communication with S3");
        return;
    }

    let appstate = Arc::new(AppState {
        csrf_instance : csrf::Csrf::new("test_key_12345".to_string()),
        database: database::Database::new().await.unwrap(),
        op: op.unwrap().finish()
    });

    let cors = CorsLayer::new()
        .allow_methods([Method::GET, Method::POST])
        .allow_headers([CONTENT_TYPE, COOKIE, SET_COOKIE])
        .allow_origin("http://localhost:5173".parse::<HeaderValue>().unwrap())
        .allow_credentials(true);

    // build our application with a single router
    let app = Router::new()
        .route("/register", get(invalid_get).post(register))
        .route("/csrfcheck", get(csrf_token_check))
        // .route("/csrf", get(csrf_token_request))
        .route("/logout", get(logout))
        .route("/test", post(json_test))
        .route("/login", post(login))
        .route("/presign", get(presign_write_test))
        .route("/testread", get(presign_read_test))
        .with_state(appstate)
        .layer(
            ServiceBuilder::new()
                .layer(CookieManagerLayer::new())
                .layer(cors)
        );
        
    // run our app with hyper, listening globally on port 3000
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}


async fn invalid_get() -> &'static str {
    "You're not supposed to be here. What are you doing?\nここに入るべきではない。何してるの？"
}

async fn register(State(state) : State<Arc<AppState>>,
                Json(payload) : Json<Request<CreateUser>>) -> http::StatusCode {

    let dbquery = state.database.register(payload.payload);
    if dbquery.await.is_err() {
         return http::StatusCode::BAD_REQUEST;
    }
    http::StatusCode::OK
}


#[debug_handler]
async fn login(State(state) : State<Arc<AppState>>,
    cookie: Cookies,
    Json(payload) : Json<Request<User>>) -> http::StatusCode {

    
    let auth_res = state.database.authenticate_user(payload.payload).await;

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

async fn logout(State(state) : State<Arc<AppState>>, cookie: Cookies) -> http::StatusCode {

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

#[debug_handler]
async fn presign_write_test(State(state) : State<Arc<AppState>>, cookie: Cookies) -> String {

    let req = state.op.presign_write("test.txt", Duration::from_secs(300)).await;

    if req.is_err() {
        println!("Error requesting for presign url");
        return "internal error".to_string();
    }

    let uri = req.unwrap().uri().clone();

    let url = format!("{}://{}:{}{}", uri.scheme_str().expect(""), uri.host().expect(""), uri.port().expect(""), uri.path_and_query().expect(""));
    
    url
}


#[debug_handler]
async fn presign_read_test(State(state) : State<Arc<AppState>>, cookie: Cookies) -> String {
    let req = state.op.presign_read("test.txt", Duration::from_secs(300)).await;

    if req.is_err() {
        println!("Error requesting for presign url");
        return "internal error".to_string()
    }

    let uri = req.unwrap().uri().clone();

    let url = format!("{}://{}:{}{}", uri.scheme_str().expect(""), uri.host().expect(""), uri.port().expect(""), uri.path_and_query().expect(""));
    
    url
}