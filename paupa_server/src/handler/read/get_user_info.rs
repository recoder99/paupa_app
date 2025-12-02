use axum::extract::{
    Json, Path, State
};
use axum::{Extension, http};
use axum_macros::debug_handler;
use opendal::Execute;
use tower_cookies::{
    Cookies,
    Cookie,
    cookie::Expiration
};
use uuid::Uuid;
use crate::middleware::authentication::session::CurrentUser;
use crate::structs::{PersonalInformation, UserInfo, UserInfoLimited};
use crate::{
    AppState,
    CreateUser,
    Request, paupa_database
};
use std::sync::Arc;

#[debug_handler]
pub async fn get_user_info(
    State(state) : State<Arc<AppState>>,
    Extension(current_user) : Extension<CurrentUser>,
    cookie: Cookies) -> (http::StatusCode, Json<UserInfo>) {
    let user_info_query = paupa_database::user_query::get_user_info(&state.db_pool, current_user).await;
    let empty_json = UserInfo {
        personal_info: PersonalInformation {
            first_name: "".to_string(),
            last_name: "".to_string(),
            phone_number: "".to_string(),
        },
        role: "".to_string(),
    };
    if user_info_query.is_err() {
        println!("database error");
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(empty_json))
    }

    let user_info_query_res = user_info_query.unwrap();

    return (http::StatusCode::OK, Json(user_info_query_res));
}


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