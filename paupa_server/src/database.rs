use sqlx::{postgres::PgPoolOptions, query_file, Pool, Postgres};

struct Database {
    pool : Pool<Postgres>,
}

impl Database {
    async fn new() -> Result<Self, sqlx::Error> {
        let pool = PgPoolOptions::new()
            .max_connections(5)
            .connect("postgresql://papp@localhost/paupadb").await?;

        Ok(Self {pool})
    }
}