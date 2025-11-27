use chrono::Utc;
use sqlx::{Pool, Postgres, pool, query};

use crate::{middleware::authentication::session::CurrentUser, structs::User};

pub async fn authenticate_session(db_pool : &Pool<Postgres>, session_id: String) -> Result<CurrentUser, sqlx::Error> {
    let query = sqlx::query!(
        "
        SELECT 
        users.user_id,
        session.session_id,
        user_roles.role_id,
        session.expires

        FROM users 
        INNER JOIN session
        ON users.user_id=session.user_id
        INNER JOIN user_roles ON user_roles.user_id=session.user_id
        WHERE session.session_id=$1 AND is_active=true;
        ", session_id
    ).fetch_one(db_pool).await;

    if query.is_err() {
        let err = query.err().unwrap();

        match err {
            sqlx::Error::RowNotFound => println!("session_id does not exist: {}", session_id),
            _ => println!("internal database error")
        }

        return Err(err);
    }

    let query_res = query.unwrap();

    let expiry = &query_res.expires.unwrap();
    let now = Utc::now();

    let diff = expiry.clone() - now;

    if diff.num_seconds() < 0 {
        println!("session expired");
        return Err(sqlx::Error::RowNotFound);
    }

    Ok(CurrentUser {
        user_id: query_res.user_id,
        role_id: query_res.role_id.expect("role must exist")
    })

    
}