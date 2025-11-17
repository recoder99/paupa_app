use chrono::Utc;
use sqlx::{Pool, Postgres, pool, query};

use crate::structs::User;

pub async fn authenticate_session(db_pool : &Pool<Postgres>, session_id: String) -> Result<(), sqlx::Error> {
    let query = sqlx::query!(
        "
        SELECT users.user_id, session.session_id, session.expires FROM users 
        INNER JOIN session 
        ON users.user_id=session.user_id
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

    Ok(())

    
}