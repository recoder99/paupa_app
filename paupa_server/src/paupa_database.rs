pub mod authentication;
pub mod user_query;

use std::{fmt::Debug, str::FromStr};

use argon2::{password_hash::{self, PasswordHashString, Salt}, Argon2, PasswordHasher};
use base64::{prelude::BASE64_STANDARD_NO_PAD, Engine};
use ::chrono::{Days, Utc};
use crypto::common::rand_core::OsRng;
use rand::Rng;
use sqlx::{postgres::PgPoolOptions, query_as, Pool, Postgres, types::chrono};
use crate::structs::*;
use password_hash::{PasswordHash, PasswordVerifier};


#[derive(Debug)]
pub struct Session {
    pub id: String,
    pub expiry: chrono::DateTime<Utc>
}
pub struct Database {
    pool : Pool<Postgres>
}

impl Database {

    pub async fn new() -> Result<Self, sqlx::Error> {
        let pool = PgPoolOptions::new()
            .max_connections(5)
            .connect("postgresql://papp@localhost/paupadb").await?;

        Ok(Self {pool})
    }
    
    pub async fn register(&self, info : CreateUser) -> Result<(), sqlx::Error>{
        //salt generation
        let new_salt = &password_hash::SaltString::generate(&mut OsRng);
        let salt : Salt = new_salt.try_into().unwrap();

        //password hashing
        let argon2 = Argon2::default();
        let hash_res = argon2.hash_password(info.user_info.password.as_bytes(), salt);

        if hash_res.is_err() {
            return Err(sqlx::Error::InvalidArgument(String::from_str("failed to hash password").unwrap()));
        }

        let hashed_pwd = hash_res.unwrap().to_string();

        let res_init = sqlx::query!(
            "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING user_id;",
            info.user_info.username,
            hashed_pwd)
            .fetch_one(&self.pool)
            .await?;


        sqlx::query!(
            "
            INSERT INTO users_personal_name (user_id, first_name, last_name) VALUES ($1, $2, $3);
            ", res_init.user_id, info.personal_info.first_name, info.personal_info.last_name
        ).execute(&self.pool).await?;

        sqlx::query!(
            "
            INSERT INTO phone_number (user_id, phone_number) VALUES ($1, $2)
            ", res_init.user_id, info.personal_info.phone_number
        ).execute(&self.pool).await?;

        Ok(())
    }
    

    pub async fn authenticate_user(&self, user : User) -> Result<Session, sqlx::Error>
    {
        let query = sqlx::query!(
            "
            SELECT user_id, username, password FROM users WHERE username=$1
            ", user.username)
            .fetch_one(&self.pool).await?;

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
        ).execute(&self.pool).await?;

        let new_session = Session {
            id : sid_str,
            expiry : expiry_utc.expect("it just add days wtf")
        };
        Ok(new_session)
    }

    pub async fn logout_user(&self, session_id : String) -> Result<(), sqlx::Error> {
        let query = sqlx::query!(
            "
            UPDATE session
            SET is_active = false
            WHERE session_id = $1;
            ", session_id
        ).execute(&self.pool).await;

        if query.is_err() {
            println!("cannot find the session_id in database");
            return Err(query.unwrap_err());
        }

        Ok(())
    }

    pub async fn verify_session (&self, session_id : String) -> Result<(), sqlx::Error> {
        let query = sqlx::query!(
            "
            SELECT session_id FROM session WHERE session_id=$1;
            ", session_id
        ).fetch_one(&self.pool).await;

        if query.is_err() {
            println!("Session_id not found in the database");
            return Err(query.unwrap_err())
        }
        
        Ok(())
    }
}