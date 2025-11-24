use std::{sync::Arc, time::Duration};
use axum::extract::State;
use crate::AppState;
use tower_cookies::Cookies;

pub async fn presign_write_test(State(state) : State<Arc<AppState>>, cookie: Cookies) -> String {

    let req = state.op.presign_write("test.txt", Duration::from_secs(300)).await;

    if req.is_err() {
        println!("Error requesting for presign url");
        return "internal error".to_string();
    }

    let presign_res = req.unwrap();
    let header = presign_res.header().clone();

    let val = header.get("host");

    if val.is_none() {
        println!("no header");
    }
    
    let url = presign_res.uri().to_string();

    url
}

pub async fn presign_read_test(State(state) : State<Arc<AppState>>, cookie: Cookies) -> String {
    let req = state.op.presign_read("test.txt", Duration::from_secs(300)).await;

    if req.is_err() {
        println!("Error requesting for presign url");
        return "internal error".to_string()
    }

    let uri = req.unwrap().uri().clone();

    let url = format!("{}://{}:{}{}", uri.scheme_str().expect(""), uri.host().expect(""), uri.port().expect(""), uri.path_and_query().expect(""));
    
    url
}