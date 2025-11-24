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
use sqlx::{Pool, Postgres, postgres::PgPoolOptions};
use tower_cookies::{cookie::{Expiration}, Cookie, CookieManagerLayer, Cookies};
use tower::ServiceBuilder;

mod structs;
mod csrf;
mod paupa_database;
mod handler;
mod middleware;


use csrf:: {
    Csrf,
};
use axum_macros:: {
    debug_handler
};

use serde_json::Value;
use tower_http::cors::{Any, CorsLayer};
use crate::{paupa_database::Database};

use structs::*;

struct AppState {
    csrf_instance: Csrf,
    database: Database,
    db_pool: Pool<Postgres>,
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

    let pool = PgPoolOptions::new()
            .max_connections(5)
            .connect("postgresql://papp@localhost/paupadb").await.unwrap();

    let appstate = Arc::new(AppState {
        csrf_instance : csrf::Csrf::new("test_key_12345".to_string()),
        database: paupa_database::Database::new().await.unwrap(),
        db_pool: pool,
        op: op.unwrap().finish()
    });

    // let cors = CorsLayer::new()
    //     .allow_methods([Method::GET, Method::POST])
    //     .allow_headers([CONTENT_TYPE, COOKIE, SET_COOKIE])
    //     .allow_origin("http://localhost:5173".parse::<HeaderValue>().unwrap())
    //     .allow_credentials(true);

    // build our application with a single router
    let app = Router::new()
        .route("/presign", get(handler::presign_test::presign_write_test))
        .route("/testread", get(handler::presign_test::presign_read_test))
        .route("/getuserinfo", get(handler::read::get_user_info_handler))
        .route("/createlease", post(handler::create::create_lease))
        .route("/getleaselist", get(handler::read::get_leases))
        .route_layer(axum::middleware::from_fn_with_state(appstate.clone(), middleware::authentication::session::verify))
        .route("/register", get(invalid_get).post(handler::authentication::register))
        .route("/csrfcheck", get(csrf_token_check))
        // .route("/csrf", get(csrf_token_request))
        .route("/login", post(handler::authentication::login))
        .route("/logout", get(handler::authentication::logout))
        .route("/test", post(json_test))
        
        .with_state(appstate)
        .layer(
            ServiceBuilder::new()
                .layer(CookieManagerLayer::new())
                // .layer(cors)
        );
    // run our app with hyper, listening globally on port 3000
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}


async fn invalid_get() -> &'static str {
    "You're not supposed to be here. What are you doing?\nここに入るべきではない。何してるの？"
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