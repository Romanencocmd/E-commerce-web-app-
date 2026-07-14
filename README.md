# E-commerce Web App

Vendora Atelier is a full-stack ecommerce application built with a React and Vite storefront, a FastAPI backend, and PostgreSQL-backed product and account data. The project focuses on a polished shopping experience, responsive layouts, dark and light themes, and a stronger authentication foundation with JWT access tokens and secure refresh sessions.

## Highlights

- Premium responsive storefront with dark and light themes
- Database-backed product catalog with search, category filtering, sorting, and pagination
- Product detail pages connected to the same text-and-photo visual style as the homepage featured carousel
- Cart and checkout flow with authenticated payment intent creation
- Account flows for sign up, sign in, email verification, password reset, profile, settings, and support
- JWT authorization with short-lived access tokens, rotating refresh cookies, CSRF protection, and database-backed sessions
- Hardened backend defaults for CORS, trusted hosts, security headers, request limits, rate limiting, password hashing, upload validation, and safer error handling

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React, JavaScript, Vite, React Router, lucide-react, Oxlint |
| Backend | Python, FastAPI, SQLModel, SQLAlchemy, PyJWT, pwdlib, Pillow |
| Database | PostgreSQL with asyncpg |
| Security | JWT bearer access tokens, HttpOnly refresh cookies, CSRF tokens, Argon2 password hashing |

## Project Structure

```text
app/
  Frontend/           React + Vite ecommerce UI
  Backend/            FastAPI routes, models, schemas, services, and tests
  main.py             FastAPI application entry point
  requirements.txt    Backend Python dependencies
  .env.example        Example backend environment variables
  setup_postgres.sql  Local PostgreSQL setup helper
```

## Getting Started

### Prerequisites

- Node.js and npm
- Python 3.11 or newer
- PostgreSQL

### Backend

Create a local environment file from the example and replace every placeholder secret before using it outside local development.

```bash
cd app
python -m venv ../venv
../venv/Scripts/activate
pip install -r requirements.txt
copy .env.example .env
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

The backend health endpoint is available at:

```text
http://127.0.0.1:8000/health
```

### Frontend

```bash
cd app/Frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

The storefront is available at:

```text
http://127.0.0.1:5173
```

## Verification

```bash
cd app/Frontend
npm run lint
npm run build
```

```bash
cd ../..
venv/Scripts/python.exe -m unittest discover -s app/Backend/tests -q
venv/Scripts/python.exe -m compileall -q app
```

## Security Notes

This repository includes stronger application-level security patterns, but no project should be described as completely secure. Production deployment still requires HTTPS, production-grade secret management, rotated database credentials, exact CORS and host configuration, server-verified CAPTCHA, real payment provider integration, distributed rate limiting, migrations and backups, monitoring, dependency scanning, and secure infrastructure configuration.

Never commit real `.env` files, API keys, database passwords, payment credentials, SMTP passwords, or JWT secrets.

## Repository

GitHub: [Romanencocmd/E-commerce-web-app-](https://github.com/Romanencocmd/E-commerce-web-app-)
