use axum::extract::Query;

use crate::structs::Pagination;

pub async fn param_test(pagination : Query<Pagination>) {
    println!("test param test handler");
    println!("page: {}, per_page: {}", pagination.page, pagination.per_page);
}