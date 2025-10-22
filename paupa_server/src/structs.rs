use serde::Deserialize;

#[derive(Deserialize)]
pub struct User {
    pub username : String,
    pub password : String
}

#[derive(Deserialize)]
pub struct PersonalInformation {
    pub first_name : String,
    pub last_name : String,
    pub phone_number : String,
}

#[derive(Deserialize)]
pub struct CreateUser {
    pub user_info : User,
    pub personal_info : PersonalInformation,
}

#[derive(Deserialize)]
pub struct Request <T> {
    pub payload: T,
    pub csrf_token: String,
}
