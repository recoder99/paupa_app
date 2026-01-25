use axum::Json;
use sqlx::{Pool, Postgres, query, types::BigDecimal};

use crate::structs::{LeasePostRequest, Leases};

pub async fn post_leases(db_pool : &Pool<Postgres>, leases : LeasePostRequest) -> Result<Vec<String>, sqlx::Error> {
    
    let insert_lease_query = sqlx::query!(
        "
        INSERT INTO leases (name, price, description, lng, lat)
        VALUES ($1, $2, $3, $4, $5) RETURNING id
        ", leases.lease.name, 
        leases.lease.price, 
        leases.lease.description, 
        leases.lease.location.lng,
        leases.lease.location.lat
    ).fetch_one(db_pool).await;

    if insert_lease_query.is_err() {
        return Err(insert_lease_query.err().unwrap());
    }

    let lease_id = insert_lease_query.unwrap().id;

    let mut presign_id_list : Vec<String> = Vec::new();

    for (i, metadata) in leases.images.iter().enumerate(){

        //for now just assume the user will upload images
        let presign_id_query = sqlx::query!(
            "
            INSERT INTO images DEFAULT VALUES
            RETURNING s3_id, id;
            "
        ).fetch_one(db_pool).await;

        if presign_id_query.is_err() {
            return Err(presign_id_query.err().unwrap());
        }

        let presign_id = presign_id_query.unwrap();        

        let leases_img_query = sqlx::query!(
            "
            INSERT INTO leases_img (leases_id, img_id, seq)
            VALUES ($1, $2, $3);
            ", lease_id, presign_id.id, i as i32
        ).execute(db_pool).await;

        if leases_img_query.is_err() {
            return Err(leases_img_query.err().unwrap());
        }

        presign_id_list.push(presign_id.s3_id);
    }

    Ok(presign_id_list)

}