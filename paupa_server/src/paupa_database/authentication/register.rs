use argon2::{password_hash::{self, PasswordHashString, Salt}, Argon2, PasswordHasher};
use base64::{prelude::BASE64_STANDARD_NO_PAD, Engine};
use ::chrono::{Days, Utc};
use crypto::common::rand_core::OsRng;
use rand::Rng;
use sqlx::{postgres::PgPoolOptions, query_as, Pool, Postgres, types::chrono};
use crate::structs::*;
use password_hash::{PasswordHash, PasswordVerifier};


pub async fn register(db_pool : &Pool<Postgres>, info : CreateUser) -> Result<(), sqlx::Error>{
        //salt generation
        let new_salt = &password_hash::SaltString::generate(&mut OsRng);
        let salt : Salt = new_salt.try_into().unwrap();

        //password hashing
        let argon2 = Argon2::default();
        let hash_res = argon2.hash_password(info.user_info.password.as_bytes(), salt);

        if hash_res.is_err() {
            return Err(sqlx::Error::InvalidArgument("failed to hash password".to_string()));
        }

        let hashed_pwd = hash_res.unwrap().to_string();

        let res_init = sqlx::query!(
            "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING user_id;",
            info.user_info.username,
            hashed_pwd)
            .fetch_one(db_pool)
            .await;

        if res_init.is_err() {
            println!("Error creating user:");
            return Err(res_init.unwrap_err());
        }

        let new_user = res_init.unwrap();

        sqlx::query!(
            "
            INSERT INTO users_personal_name (user_id, first_name, last_name) VALUES ($1, $2, $3);
            ", new_user.user_id, info.personal_info.first_name, info.personal_info.last_name
        ).execute(db_pool).await?;

        sqlx::query!(
            "
            INSERT INTO phone_number (user_id, phone_number) VALUES ($1, $2)
            ", new_user.user_id, info.personal_info.phone_number
        ).execute(db_pool).await?;

        if new_user.user_id == 1 { //If the user is the first user, set the user to admin
            println!("First user!! will set as admin");
            let role_query = sqlx::query!(
                "
                INSERT INTO user_roles(user_id, role_id) VALUES ($1, 1);
                ", new_user.user_id
            ).execute(db_pool).await;

            if role_query.is_err() {
                let err = role_query.unwrap_err();
                println!("Error assigning role {}", err);
                return Err(err);
            }
        } else {
            let role_query = sqlx::query!(
                "
                INSERT INTO user_roles(user_id, role_id) VALUES ($1, 2);
                ", new_user.user_id
            ).execute(db_pool).await;

            if role_query.is_err() {
                let err = role_query.unwrap_err();
                println!("Error assigning role {}", err);
                return Err(err);
            }
        }
        Ok(())
    }