# Payment Gateway Simulator

A Spring Boot application and responsive web interface for exploring a simulated payment lifecycle. It uses JWT authentication and a database-backed API; no real payment provider is contacted and no real money is moved.

## Features

- Landing page, registration, and login
- Authenticated payment dashboard and paginated payment list
- Create and inspect payments
- Request refunds for eligible successful payments
- Responsive layout for desktop and mobile
- JWT authentication, BCrypt password hashing, validation, and centralized API errors
- PostgreSQL with Docker Compose for local development and Render deployment

## Stack

- Java 21, Spring Boot, Spring Security, Spring Data JPA, Maven
- PostgreSQL 16 (development/test coverage also uses H2)
- Plain HTML, CSS, and JavaScript served by Spring Boot

## Run locally

### Persistent local database without Docker

Run the app with its file-backed H2 profile. Database files are stored under `data/` and remain there across app restarts:

```sh
mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

On macOS/Linux, use `./mvnw spring-boot:run -Dspring-boot.run.profiles=local`.

### PostgreSQL with Docker

Start PostgreSQL using Docker Desktop:

```sh
docker compose up -d
mvnw.cmd spring-boot:run
```

The Compose service keeps database data in the persistent `postgres-data` volume. Open [http://localhost:8080](http://localhost:8080), create an account, and log in.

The application accepts `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`; local PostgreSQL defaults are `localhost:5432` and database/user `payment_gateway`. The Compose-only development password is `root`. Set `JWT_SECRET` to a private, sufficiently long secret outside local development.

Run the test suite with `./mvnw test` (Windows: `mvnw.cmd test`). Tests use an in-memory H2 database and do not require Docker or PostgreSQL.

## Deploy to Render

The Dockerfile builds the Spring Boot application and its static frontend as one Render Web Service. Create a Render PostgreSQL database and a Docker Web Service from this repository, in the same region. Configure the web service environment with:

| Key | Value |
|---|---|
| `DB_HOST` | Render PostgreSQL internal hostname |
| `DB_PORT` | PostgreSQL internal port (usually `5432`) |
| `DB_NAME` | Render PostgreSQL database name |
| `DB_USER` | Render PostgreSQL username |
| `DB_PASSWORD` | Render PostgreSQL password |
| `JWT_SECRET` | A newly generated, strong random secret |

Render supplies `PORT` to the web service; the application listens on it automatically. Never set `JWT_SECRET` to the development fallback in a deployed service, and do not commit database credentials. Use the database's **internal** hostname for a service in the same Render region. Deployments use `ddl-auto=update`; use managed backups and migrations before evolving production schemas.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register with a username and password |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/auth/me` | Get the authenticated account profile |
| POST | `/api/payments` | Create a payment (Merchant/Admin role) |
| GET | `/api/payments` | Get a paginated payment list (Merchant/Admin role) |
| GET | `/api/payments/{id}` | Get a payment by ID |
| PUT | `/api/payments/{id}/status` | Update a payment status (Merchant/Admin role) |
| POST | `/api/payments/{id}/refunds` | Request a refund |

The current API does not expose refund-history, webhook, merchant-management, or admin-dashboard endpoints. New registrations receive the `MERCHANT` role so they can use the simulator's payment creation and listing APIs. Administrative operations remain limited to `ADMIN` accounts.

## Project layout

```text
src/main/java/       Spring Boot API
src/main/resources/
  static/            Web interface
  application.properties
  application-local.properties
src/test/            Application tests and H2 test configuration
docker-compose.yml   Local PostgreSQL service
Dockerfile           Render Docker Web Service build
data/                File-backed local H2 database (git-ignored)
```
