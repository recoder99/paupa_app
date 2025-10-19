use serde_json::Deserialize;

#[derive(Deserialize)]
struct User {
    username : String,
    password : String
}

#[derive(Deserialize)]
struct PersonalInformation {
    first_name : String,
    last_name : String,
    phone_number : String,
}

#[derive(Deserialize)]
struct CreateUser {
    user_info : User,
    personal_info : PersonalInformation,
}

#[derive(Deserialize)]
struct Request <T> {
    payload: T,
    csrf_token: String,
}
