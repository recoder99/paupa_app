use std::{sync::Arc, time::Duration};

use axum::{Json, extract::State, http};
use uuid::Uuid;

use crate::{AppState, structs::{ImageMetadata, PresignResponse}};

pub async fn create_image_upload(
    State(state) : State<Arc<AppState>>,
    Json(img_metadata) : Json<Vec<ImageMetadata>>
) -> (http::StatusCode, Json<Vec<PresignResponse>>) {

    let mut response : Vec<PresignResponse> = Vec::new();

    for metadata in img_metadata {
        //verify metadata



        
        //create new presign url
        let uuid = Uuid::new_v4();
        let presign_expiry = Duration::from_secs(300);
        let uuid_str = uuid.to_string();
        let presign_op = state.op.presign_write(uuid_str.as_str(), presign_expiry).await;

        if presign_op.is_err() {
            println!("Error obtaining presign url: {}", presign_op.unwrap_err());
            return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(Vec::new()));
        }

        let presign_res = presign_op.unwrap();
        let presign_uri = presign_res.uri();

        response.push(PresignResponse { path: uuid_str, presign_url: presign_uri.to_string() });
    }

    return (http::StatusCode::OK, Json(response));
}