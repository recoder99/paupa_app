use argon2::{password_hash::{self, PasswordHashString, Salt}, Argon2, PasswordHasher};
use base64::{prelude::BASE64_STANDARD_NO_PAD, Engine};
use ::chrono::{Days, Utc};
use crypto::common::rand_core::OsRng;
use rand::Rng;
use sqlx::{postgres::PgPoolOptions, query_as, Pool, Postgres, types::chrono};
use crate::{paupa_database::Session, structs::*};
use password_hash::{PasswordHash, PasswordVerifier};

pub async fn authenticate_user(db_pool : &Pool<Postgres>, user : User) -> Result<Session, sqlx::Error>
{
    let query = sqlx::query!(
        "
        SELECT user_id, username, password FROM users WHERE username=$1
        ", user.username)
        .fetch_one(db_pool).await?;
    let password_hash = PasswordHash::new(&query.password);
    if password_hash.is_err()
    {
        println!("Invalid hash value");
        return Err(sqlx::Error::InvalidArgument("Invalid hash value".to_string()));
    }
    let verify_result = Argon2::default().verify_password(user.password.as_bytes(), &password_hash.unwrap());
    if verify_result.is_err()
    {
        println!("Password does not match");
        return Err(sqlx::Error::RowNotFound)
    }
    let raw_session_id : [u8;32];
    {
        let mut rng = rand::rng();
        raw_session_id = rng.random::<[u8;32]>();
    }
    //create session Id
    
    let sid_str = BASE64_STANDARD_NO_PAD.encode(raw_session_id.as_slice());
    
    //store session id to database given user
    let now_utc = Utc::now();
    let expiry_utc = now_utc.checked_add_days(Days::new(1));
    
    
    sqlx::query!(
        "
        INSERT INTO session (user_id, session_id, is_active, expires)
        VALUES ($1, $2, $3, $4);
        ",
        query.user_id,
        sid_str.clone(),
        true,
        expiry_utc
    ).execute(db_pool).await?;
    let new_session = Session {
        id : sid_str,
        expiry : expiry_utc.expect("it just add days wtf")
    };
    Ok(new_session)
}