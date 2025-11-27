use sqlx::{Pool, Postgres, query};
use crate::{middleware::authentication::session::CurrentUser, structs::{PersonalInformation, User, UserInfo}};

pub async fn get_user_info(db_pool : &Pool<Postgres>, 
    current_user : CurrentUser) -> Result<UserInfo, sqlx::Error> {
    let query = sqlx::query!(
    "
    SELECT 
    users_personal_name.user_id, 
    users_personal_name.first_name, 
    users_personal_name.last_name
    FROM users_personal_name
    WHERE user_id=$1;
    ", current_user.user_id).fetch_one(db_pool).await;

    if query.is_err() {
        return Err(query.err().unwrap());
    }

    let query_res = query.unwrap();

    let p_info = PersonalInformation {
        first_name: query_res.first_name,
        last_name: query_res.last_name,
        phone_number: "+69420".to_string()
    };

    let role_name_query = sqlx::query!(
        "SELECT roles.name FROM roles WHERE id=$1", 
        current_user.role_id).fetch_one(db_pool).await;
    
    if role_name_query.is_err() {
        return Err(role_name_query.unwrap_err());
    }

    let final_res = UserInfo {
        personal_info: p_info,
        role: role_name_query.unwrap().name.expect("Role should exist")
    };

    Ok(final_res)
}