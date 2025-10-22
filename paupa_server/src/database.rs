use std::{fmt::Debug, str::FromStr};

use argon2::{password_hash::{self, PasswordHashString, Salt}, Argon2, PasswordHasher};
use axum::http::Error;
use crypto::common::rand_core::OsRng;
use sqlx::{postgres::PgPoolOptions, query_as, Pool, Postgres};
use crate::structs::*;
use password_hash::{PasswordHash, PasswordVerifier};

pub struct Database {
    pool : Pool<Postgres>,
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
    

    pub async fn authenticate_user(&self, user : User) -> Result<(), sqlx::Error>
    {
        let query = sqlx::query!(
            "
            SELECT username, password FROM users WHERE username=$1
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
        Ok(())
    }
}