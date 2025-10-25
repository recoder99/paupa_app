use rand::{TryRngCore};
use sha2::Sha256;
use hmac::{Hmac, Mac};
use base64::prelude::*;

type HmacSha256 = Hmac<Sha256>;
type Result<T, CsrfError> = std::result::Result<T, CsrfError>;

#[derive(Debug)]
#[non_exhaustive]
pub enum CsrfError {
    InvalidToken,
    InvalidSessionId,
    TokenNotMatch,
    InternalError
}

pub struct Csrf
{
    key: String,
}

impl Csrf {
    pub fn new(new_key : String) -> Self {
        Csrf { key: new_key }
    }

    pub fn generate(&self, session_id : String) -> Result<String, CsrfError>{

        let mut hmac = HmacSha256::new_from_slice(self.key.as_bytes()).unwrap();

        let mut rng = rand::rngs::OsRng;        
        let mut random_val : [u8;32] = [42;32];


        let rand_os_byte =rng.try_fill_bytes(&mut random_val);

        if rand_os_byte.is_err() {
            println!("Failed to generate random value from operating system");
            return Err(CsrfError::InternalError);
        }

        hmac.update(session_id.as_bytes());
        hmac.update(random_val.as_slice());

        let final_res = format!("{}{}", BASE64_STANDARD.encode(hmac.finalize().into_bytes()), BASE64_STANDARD.encode(random_val));

        println!("{}", final_res);

        Ok(final_res)
    }

    pub fn validate(&self, token : String, session_id : String) -> Result<(), CsrfError> {

        let split_token = token.split_at(44);

        let token_bytes = BASE64_STANDARD.decode(split_token.0);

        if token_bytes.is_err() {
            println!("CsrfError: Token cannot be decoded");
            return Err(CsrfError::InvalidToken);
        }

        let random_val_bytes = BASE64_STANDARD.decode(split_token.1);

        if random_val_bytes.is_err() {
            println!("CsrfError: Random value cannot be decoded");
            return  Err(CsrfError::InvalidToken);
        }

        let session_id_bytes = session_id.as_bytes();

        let mut hmac = HmacSha256::new_from_slice(self.key.as_bytes())
        .expect("Should work with any key");

        hmac.update(&session_id_bytes);
        hmac.update(&random_val_bytes.unwrap());

        let verify = hmac.verify_slice(&token_bytes.unwrap());

        if verify.is_err() {
            return Err(CsrfError::TokenNotMatch);
        }

        Ok(())
    }
}