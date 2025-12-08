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
mod handler;
mod middleware;
mod paupa_database;

use csrf:: {
    Csrf,
};
use axum_macros:: {
    debug_handler
};

use serde_json::Value;
use tower_http::cors::{Any, CorsLayer};

use structs::*;

use crate::paupa_database::user_query::get_user_info_by_uuid;

struct AppState {
    csrf_instance: Csrf,
    db_pool: Pool<Postgres>,
    op: Operator
}


#[tokio::main]
async fn main() {
    let api_endpoint = std::env::var("API_ENDPOINT_URL").expect("Environment variable API_ENDPOINT_URL is not specified");
    let db_url = std::env::var("DATABASE_URL").expect("Environment variable DATABASE_URL is not specified");
    
    let s3_url = std::env::var("S3_ENDPOINT_URL").expect("Environment variable S3_ENDPOINT_URL is not specified");
    let s3_region = std::env::var("S3_REGION").expect("Environment variable S3_REGION is not specified");
    let s3_bucket = std::env::var("S3_BUCKET").expect("Environment variable S3_BUCKET is not specified");
    let s3_access_key = std::env::var("S3_ACCESS_KEY").expect("Environment variable S3_ACCESS_KEY is not specified");
    let s3_secret_key = std::env::var("S3_SECRET_KEY").expect("Environment variable S3_SECRET_KEY is not specified");
    
    let builder = S3::default()
        .endpoint(&s3_url)
        .region(&s3_region)
        .bucket(&s3_bucket)
        .access_key_id(&s3_access_key)
        .secret_access_key(&s3_secret_key);

    let op = Operator::new(builder);
    if op.is_err() {
        println!("error in communication with S3");
        return;
    }
    println!("Connecting to database...");
    let pool = PgPoolOptions::new()
            .max_connections(5)
            .connect(db_url.as_str()).await;

    if pool.is_err() {
        panic!("Connection to database failed: {}", pool.unwrap_err());
    }
    println!("Connection to database complete");
    let appstate = Arc::new(AppState {
        csrf_instance : csrf::Csrf::new("test_key_12345".to_string()),
        db_pool: pool.unwrap(),
        op: op.unwrap().finish()
    });

    // let cors = CorsLayer::new()
    //     .allow_methods([Method::GET, Method::POST])
    //     .allow_headers([CONTENT_TYPE, COOKIE, SET_COOKIE])
    //     .allow_origin("http://localhost:5173".parse::<HeaderValue>().unwrap())
    //     .allow_credentials(true);

    // build our application with a single router
    let app = Router::new()
        .route("/getbalance", get(handler::read::get_balance))
        .route("/getuserinfo", get(handler::read::get_user_info))
        .route("/getuserlease", get(handler::read::get_user_lease))
        .route("/createlease", post(handler::create::create_lease))
        .route("/getlease", get(handler::read::get_lease))
        .route("/getleaselist", get(handler::read::get_lease_list))
        .route("/getleasereq", get(handler::read::get_lease_request))
        .route("/getuserinfo/{uuid}", get(get_user_info_by_uuid))
        .route("/logout", post(handler::authentication::logout))
        .route("/respondleaserequest", post(handler::update::respond_lease_request))
        .route("/requestimgupload", post(handler::create::create_image_upload))
        .route("/requestlease", post(handler::create::create_lease_request))
        .route("/getpaymentmethod", get(handler::read::get_payment_methods))
        .route("/requestpayment", post(handler::create::create_payment_request))
        .route("/updatebills", post(handler::update::update_bills))
        .route("/getpaymentrequest", get(handler::read::get_payment_request))
        .route_layer(axum::middleware::from_fn_with_state(appstate.clone(), middleware::authentication::session::verify))
        .route("/register", get(invalid_get).post(handler::authentication::register))
        .route("/csrfcheck", get(csrf_token_check))
        // .route("/csrf", get(csrf_token_request))
        .route("/login", post(handler::authentication::login))
        .route("/test", post(json_test))
        .route("/paramtest", get(handler::read::param_test))
        
        .with_state(appstate)
        .layer(
            ServiceBuilder::new()
                .layer(CookieManagerLayer::new())
                // .layer(cors)
        );
    // run our app with hyper, listening globally on port 3000
    let listener = tokio::net::TcpListener::bind(api_endpoint).await.unwrap();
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