use std::sync::Arc;

use axum::{Extension, Json, extract::State, http};
use bigdecimal::{BigDecimal, ToPrimitive, Zero};
use serde_json::Number;

use crate::{AppState, middleware::authentication::session::CurrentUser, structs::LeaseBalance};

pub async fn get_balance(
    State(state) : State<Arc<AppState>>,
    Extension(current_user) : Extension<CurrentUser>
) -> (http::StatusCode, Json<Vec<LeaseBalance>>){
    let mut lease_balance : Vec<LeaseBalance> = Vec::new();
    let bills_query = sqlx::query!(
        "
        SELECT lease_bills.amount,
        lease_bills.user_leases_id,
        lease_bills.next_billing_period
        FROM lease_bills 
        INNER JOIN user_leases 
        ON user_leases_id = user_leases.id
        WHERE user_leases.user_id=$1
        AND lease_bills.is_settled=false
        ", current_user.user_id.to_i64()
    ).fetch_all(&state.db_pool).await;

    if bills_query.is_err() {
        println!("Cannot obtain bills: {}", bills_query.unwrap_err());
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(Vec::new()));
    }

    let bills = bills_query.unwrap();

    for bill in bills {
        lease_balance.push(LeaseBalance { 
            user_lease_id:  bill.user_leases_id,
            next_billing_date: bill.next_billing_period, 
            amount: bill.amount });
    }
    
    return (http::StatusCode::OK, Json(lease_balance));
    
}