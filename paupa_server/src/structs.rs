use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Number;
use sqlx::types::BigDecimal;
use uuid::Uuid;


#[derive(Deserialize)]
pub struct User {
    pub username : String,
    pub password : String
}

#[derive(Deserialize, Serialize)]
pub struct PersonalInformation {
    pub first_name : String,
    pub last_name : String,
    pub phone_number : String,
}

#[derive(Deserialize, Serialize)]
pub struct Leases {
    pub id : Number,
    pub name : String,
    pub price : BigDecimal,
    pub location : MapLocation,
    pub description : String,
}

#[derive(Deserialize, Serialize)]
pub struct ImageMetadata {
    pub name: String,
    pub size: Number,
    pub img_type: String
}

#[derive(Deserialize, Serialize)]
pub struct LeasePostRequest {
    pub lease: Leases,
    pub images: Vec<ImageMetadata>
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

#[derive(Deserialize, Serialize)]
pub struct UserInfo {
    pub personal_info : PersonalInformation,
    pub role : String,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct UserInfoLimited {
    pub user_uuid : Uuid,
    pub username: String,
    pub first_name: String,
    pub last_name: String,
}

#[derive(Deserialize, Serialize)]
pub struct LeaseRequest {
    pub leases_id: Number,
    pub lease_start: String,
    pub request_message: String
}

#[derive(Debug, Serialize, Deserialize)]
pub struct UserLeaseRequest {
    pub id: i64,
    pub user_uuid: Uuid,
    pub leases_id: i64,
    pub lease_start: NaiveDate,
    pub request_message: String,
    pub status_id: i32
}

#[derive(Serialize, Deserialize)]
pub struct RespondPaymentRequest {
    pub payment_id : i64,
    pub is_accept : bool
}

#[derive(Serialize, Deserialize)]
pub struct RespondLeaseRequest {
    pub user_lease_request_id : i64,
    pub is_accept : bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Session {
    pub id: String,
    pub expiry: DateTime<Utc>
}

#[derive(Deserialize)]
pub struct Pagination {
    pub page : usize,
    pub per_page : usize
}

#[derive(Deserialize)]
pub struct LeaseID {
    pub id: i64
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LeaseBalance {
    pub user_lease_id: i64,
    pub next_billing_date: NaiveDate,
    pub amount: BigDecimal
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PaymentRequest {
    pub payment_id : i64,
    pub user_lease_id: Uuid,
    pub payment_method: String,
    pub amount : BigDecimal,
    pub ref_no : String,
    pub proof_of_payment: Vec<String>
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PaymentRequestInfo {
    pub user_uuid : Uuid,
    pub payment_request: PaymentRequest,
    pub status: String
}

#[derive(Serialize, Deserialize)]
pub struct PresignResponse {
    pub path: String,
    pub presign_url: String
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PaymentMethod {
    pub id: i64,
    pub name: String
}

#[derive(Debug, Serialize, Deserialize)]
pub struct UserLease {
    pub uuid: Uuid,
    pub lease_id: i64,
    pub name: String
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MapLocation {
    pub lng: f32,
    pub lat: f32
}

