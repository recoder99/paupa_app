use std::sync::Arc;

use axum::{Extension, Json, extract::{Path, State}, http};
use axum_macros::debug_handler;
use tower_cookies::Cookies;
use uuid::Uuid;

use crate::{AppState, middleware::authentication::session::CurrentUser, structs::UserInfoLimited};

#[debug_handler]
pub async fn get_user_info_by_uuid(
    State(state) : State<Arc<AppState>>,
    Extension(current_user) : Extension<CurrentUser>,
    cookie: Cookies,
    Path(uuid) : Path<Uuid>) -> (http::StatusCode, Json<UserInfoLimited>) {

    let req = sqlx::query_as!(
        UserInfoLimited,
        "
        SELECT
        users.uuid AS user_uuid,
        users.username,
        users_personal_name.first_name, 
        users_personal_name.last_name
        FROM users_personal_name
        INNER JOIN users ON users.user_id=users_personal_name.user_id
        WHERE users.uuid=$1;
        ", uuid
    ).fetch_one(&state.db_pool).await;
    
    if req.is_err() {
        let empty = UserInfoLimited {
            user_uuid: Uuid::max(),
            username: "".to_string(),
            first_name: "".to_string(),
            last_name: "".to_string()
        };
        println!("Error fetching user info: {}", req.unwrap_err());
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty));
    }

    return (http::StatusCode::OK, Json(req.unwrap()));


}