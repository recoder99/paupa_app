use std::{result, str::FromStr};

use rand::{Rng};
use csrf::{AesGcmCsrfProtection, CsrfProtection};
use data_encoding::BASE64;

pub struct Csrf {
    key: [u8; 32],
    protect: AesGcmCsrfProtection,
}

pub trait Token {
    fn new() -> Self;
    fn get(&self) -> String;
    fn is_valid(&self, token: String) -> bool;
}


impl Token for Csrf {
    fn new() -> Csrf
    {
        let mut rng_instance = rand::rng();

        let gen_key = rng_instance.random::<[u8; 32]>();
        Csrf {
            key : gen_key,
            protect:  AesGcmCsrfProtection::from_key(gen_key),
        }
    }

    fn get(&self) -> String
    {
        let mut rng = rand::rng();
        let token = self.protect.generate_token(&rng.random::<[u8;64]>());

        if token.is_err(){
            return String::from_str("Error generating token").expect("should not cause error in token error handling");
        }

        token.unwrap().b64_string()
    }

    fn is_valid(&self, token : String) -> bool
    {
        let decoded_token = BASE64.decode(token.as_bytes());
        if decoded_token.is_err() {
            println!("token cannot be decoded");
            return false;
        }

        let parsed_token = self.protect.parse_token(&decoded_token.unwrap());

        !parsed_token.is_err()
    }
    
}

