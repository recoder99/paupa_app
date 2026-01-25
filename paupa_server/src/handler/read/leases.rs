use argon2::password_hash::Decimal;
use axum::extract::{
    Json, Query, State
};
use axum::http;
use axum_macros::debug_handler;
use bigdecimal::num_bigint::BigInt;
use bigdecimal::{BigDecimal, FromPrimitive, Zero};
use crypto::common::rand_core::le;
use serde::{Deserialize, Serialize};
use serde_json::{Number, json};
use tower_cookies::{
    Cookies,
    Cookie,
    cookie::Expiration
};
use crate::handler::read::get_lease_request;
use crate::structs::{LeaseID, Leases, MapLocation, PersonalInformation, UserInfo};
use crate::{
    AppState,
    CreateUser,
    Request, paupa_database
};
use std::str::FromStr;
use std::sync::Arc;
use std::time::Duration;

#[derive(Serialize, Deserialize)]

pub struct LeaseQuery {
    lease: Leases,
    img_url: Vec<String>
}

pub async fn get_leases(State(state) : State<Arc<AppState>>, cookie: Cookies) -> (http::StatusCode, Json<Vec<LeaseQuery>>){
    let empty : Vec<LeaseQuery> = Vec::new();
    let query = sqlx::query!(
        "
        SELECT id, name, price, description, lng, lat FROM leases;
        "
    ).fetch_all(&state.db_pool).await;

    if query.is_err() {
        println!("db error: cannot fetch leases");
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty));
    }

    let leases = query.unwrap();

    let mut leases_res: Vec<LeaseQuery> = Vec::new();

    for lease in leases {
        let img_query = sqlx::query!(
            "
            SELECT leases_img.id, images.s3_id FROM leases_img
            INNER JOIN images ON leases_img.img_id = images.id
            WHERE leases_img.leases_id = $1;
            ", lease.id
        ).fetch_all(&state.db_pool).await;

        if img_query.is_err() {
            return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty));
        }

        let images = img_query.unwrap();
        let mut img_urls : Vec<String> = Vec::new();

        for img in images {
            //obtain presign url
            let req = state.op
                .presign_read(img.s3_id.as_str(), Duration::from_secs(300)).await;
            
            if req.is_err() {
                println!("Error generating presign url");
                return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty))
            }

            let req_res = req.unwrap();
            let uri = req_res.uri();
            img_urls.push(uri.to_string());
        }

        let new_loc = MapLocation {
            lat: lease.lat,
            lng: lease.lng
        };

        let new_lease_query = LeaseQuery {
            lease: Leases {
                id: Into::into(lease.id),
                name: lease.name,
                description: lease.description,
                location: new_loc,
                price: lease.price,
            },
            img_url: img_urls
        };

        leases_res.push(new_lease_query);
    }
    
    return (http::StatusCode::OK, Json(leases_res));
}

pub async fn get_lease(
    State(state) : State<Arc<AppState>>, 
    cookie: Cookies,
    lease_id : Query<LeaseID>
    ) -> (http::StatusCode, Json<LeaseQuery>){

    let empty_loc = MapLocation {
        lat: 0.0,
        lng: 0.0
    };

    let empty = LeaseQuery {
        lease: Leases {
            id: Number::from_i128(0).expect(""),
            name: "".to_string(),
            price: BigDecimal::zero(),
            location: empty_loc,
            description: "".to_string()
        },
        img_url: Vec::new()
    };
    
    let req = sqlx::query!(
        "SELECT id, name, price, description, lng, lat
        FROM leases
        WHERE id=$1;", lease_id.id
    ).fetch_one(&state.db_pool).await;

    if req.is_err() {
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty));
    }

    let req_res = req.unwrap();

    let img_req = sqlx::query!(
        "
        SELECT leases_img.id, images.s3_id FROM leases_img
        INNER JOIN images ON leases_img.img_id = images.id
        WHERE leases_img.leases_id = $1;
        ", lease_id.id
    ).fetch_all(&state.db_pool).await;

    if img_req.is_err() {
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty));
    }

    let images = img_req.unwrap();
    let mut img_urls : Vec<String> = Vec::new();

    for img in images {
        //obtain presign url
        let req = state.op
            .presign_read(img.s3_id.as_str(), Duration::from_secs(300)).await;
        
        if req.is_err() {
            println!("Error generating presign url");
            return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty));
        }
        let req_res = req.unwrap();
        let uri = req_res.uri();
        img_urls.push(uri.to_string());
    }

    let new_loc = MapLocation {
        lat: req_res.lat,
        lng: req_res.lng
    };

    let new_lease_query = LeaseQuery {
        lease: Leases {
            id: Into::into(req_res.id),
            name: req_res.name,
            description: req_res.description,
            location: new_loc,
            price: req_res.price,
        },
        img_url: img_urls
    };

    println!("print: {}", new_lease_query.lease.name);

    return (http::StatusCode::OK, Json(new_lease_query));
}

#[debug_handler]
pub async fn get_lease_list(
    State(state) : State<Arc<AppState>>
) -> (http::StatusCode, Json<Vec<i64>>) {
    let req = sqlx::query!(
        "SELECT leases.id FROM leases"
    ).fetch_all(&state.db_pool).await;

    if req.is_err() {
        
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(Vec::<i64>::new()));
    }

    let mut ids : Vec<i64> = Vec::new();

    for id in req.unwrap() {
        ids.push(id.id);
    }

    return (http::StatusCode::OK, Json(ids));
}