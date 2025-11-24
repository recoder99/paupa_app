use std::{sync::Arc, time::Duration};
use axum::{Json, extract::{Request, State}, http};
use axum_macros::debug_handler;
use tower_cookies::Cookies;
use url::Url;

use crate::{AppState, paupa_database, structs::{LeasePostRequest, Leases}};

const empty_list : Vec<String> = Vec::new();

#[debug_handler]
pub async fn create_lease(
    State(state) : State<Arc<AppState>>, 
    Json(payload) : Json<LeasePostRequest>) -> (http::StatusCode, Json<Vec<String>>) {

    let insert_lease_db = paupa_database::user_query::post_leases(
        &state.db_pool, 
        payload).await;
    
    if insert_lease_db.is_err()
    {
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty_list));
    }

    println!("lease added");

    //creates presign url
    let s3_id_list = insert_lease_db.unwrap();


    let mut presign_url_list : Vec<String> = Vec::new();

    for (index, id) in s3_id_list.iter().enumerate() {
        let presign_url = state.op.presign_write(id, Duration::from_secs(500)).await;
        
        if presign_url.is_err() {
            println!("Error obtaining presign url in lease image upload");
            return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty_list));
        }

        let uri = presign_url.unwrap().uri().clone();

        presign_url_list.push(uri.to_string());
    }
    return (http::StatusCode::OK, Json(presign_url_list));
}