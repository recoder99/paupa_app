use axum::extract::{
    State,
    Json
};
use axum::{Extension, http};
use axum_macros::debug_handler;
use tower_cookies::{
    Cookies,
    Cookie,
    cookie::Expiration
};
use crate::middleware::authentication::session::CurrentUser;
use crate::structs::{PersonalInformation, UserInfo};
use crate::{
    AppState,
    CreateUser,
    Request, paupa_database
};
use std::sync::Arc;

#[debug_handler]
pub async fn get_user_info_handler(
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