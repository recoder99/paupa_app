use std::sync::Arc;

use axum::{Extension, Json, extract::State, http};

use crate::{AppState, middleware::authentication::session::CurrentUser, structs::{User, UserLease}};

pub async fn get_user_lease(
    State(state) : State<Arc<AppState>>,
    Extension(current_user) : Extension<CurrentUser>
) -> (http::StatusCode, Json<Vec<UserLease>>) {
    let user_lease_query = sqlx::query!(
        "
        SELECT
        user_leases.uuid, user_leases.leases_id, 
        user_leases.user_id, leases.name
        FROM user_leases 
        INNER JOIN leases ON user_leases.leases_id = leases.id
        WHERE user_leases.user_id=$1;
        ", current_user.user_id
    ).fetch_all(&state.db_pool).await;

    if user_lease_query.is_err() {
        println!("Error fetching user leases: {}", user_lease_query.unwrap_err());
        return (http::StatusCode::INTERNAL_SERVER_ERROR, Json(Vec::new()));
    }

    let user_leases = user_lease_query.unwrap();

    let mut user_leases_vec: Vec<UserLease> = Vec::new();

    for user_lease in user_leases {
        user_leases_vec.push({
            UserLease {
                uuid: user_lease.uuid,
                lease_id: user_lease.leases_id,
                name: user_lease.name
            }
        });
    }

    return (http::StatusCode::OK, Json(user_leases_vec));


}