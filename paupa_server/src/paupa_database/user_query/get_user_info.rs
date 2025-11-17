use axum::Json;
use sqlx::{Pool, Postgres, query};
use crate::structs::{PersonalInformation, User, UserInfo};

pub async fn get_user_info(db_pool : &Pool<Postgres>,session_id: String) -> Result<UserInfo, sqlx::Error> {
    let query = sqlx::query!(
    "
    SELECT 
    users_personal_name.user_id, 
    users_personal_name.first_name, 
    users_personal_name.last_name
    FROM users_personal_name
    INNER JOIN session ON session.user_id=users_personal_name.user_id
    WHERE session.session_id=$1;
    ", session_id).fetch_one(db_pool).await;

    if query.is_err() {
        return Err(query.err().unwrap());
    }

    let query_res = query.unwrap();

    let p_info = PersonalInformation {
        first_name: query_res.first_name,
        last_name: query_res.last_name,
        phone_number: "+69420".to_string()
    };

    let final_res = UserInfo {
        personal_info: p_info,
        role: "Test".to_string()
    };

    Ok(final_res)
}