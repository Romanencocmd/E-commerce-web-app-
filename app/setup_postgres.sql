-- Run as a PostgreSQL superuser or an account allowed to create databases/users.
-- Example:
--   psql -U postgres -f setup_postgres.sql

SELECT 'CREATE DATABASE ecommerce_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ecommerce_db')\gexec

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'ecommerce_user') THEN
    CREATE USER ecommerce_user WITH PASSWORD 'change-this-password';
  ELSE
    ALTER USER ecommerce_user WITH PASSWORD 'change-this-password';
  END IF;
END
$$;

GRANT ALL PRIVILEGES ON DATABASE ecommerce_db TO ecommerce_user;

\connect ecommerce_db

GRANT ALL ON SCHEMA public TO ecommerce_user;
