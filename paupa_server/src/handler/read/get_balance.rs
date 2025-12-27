use std::sync::Arc;

use axum::{Extension, Json, extract::State, http};
use bigdecimal::{BigDecimal, ToPrimitive, Zero};
use serde_json::Number;

use crate::{AppState, middleware::authentication::session::CurrentUser, structs::LeaseBalance};

pub async fn get_balance(
    State(state) : State<Arc<AppState>>,
    Extension(current_user) : Extension<CurrentUser>
) -> (http::StatusCode, Json<Vec<LeaseBalance>>){
    let mut lease_balance_res : Vec<LeaseBalance> = Vec::new();
    let balance_query = sqlx::query!(
        "
        SELECT id, leases_id, user_id, billing_period, balance, uuid FROM user_leases WHERE user_id=$1;
        ", current_user.user_id
    ).fetch_all(&state.db_pool).await;

    if balance_query.is_err() {
        println!("Error obtaining user balance: {}", balance_query.unwrap_err());
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(lease_balance_res));
    }

    let lease_balance = balance_query.unwrap();

    for lease in lease_balance {
        let new_lease : LeaseBalance = LeaseBalance { 
            user_lease_id: lease.id, 
            next_billing_date: 
            lease.billing_period, 
            amount: lease.balance };
        
        lease_balance_res.push(new_lease);
    }

    return (http::StatusCode::OK, Json(lease_balance_res));
}