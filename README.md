# Payment Gateway Simulator

A Spring Boot application and responsive web interface for exploring a simulated payment lifecycle. It uses JWT authentication and a database-backed API; no real payment provider is contacted and no real money is moved.

## Features

- Landing page, registration, and login
- Authenticated payment dashboard and paginated payment list
- Create and inspect payments
- Request refunds for eligible successful payments
- Responsive layout for desktop and mobile
- JWT authentication, BCrypt password hashing, validation, and centralized API errors
- MySQL with Docker Compose for local development

## Stack

- Java 21, Spring Boot, Spring Security, Spring Data JPA, Maven
- MySQL 8 (development/test coverage also uses H2)
- Plain HTML, CSS, and JavaScript served by Spring Boot

## Run locally

### Persistent local database without Docker

Run the app with its file-backed H2 profile. Database files are stored under `data/` and remain there across app restarts:

```sh
mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

On macOS/Linux, use `./mvnw spring-boot:run -Dspring-boot.run.profiles=local`.

### MySQL with Docker

Alternatively, start MySQL using Docker Desktop:

```sh
docker compose up -d
mvnw.cmd spring-boot:run
```

The Compose service keeps MySQL data in the persistent `mysql-data` volume. Open [http://localhost:8080](http://localhost:8080), create an account, and log in.

MySQL is configured for `localhost:3307`, database `payment_gateway`, and the `root` password used by `docker-compose.yml`. Set `DB_PASSWORD` if your local database uses a different password. Set `JWT_SECRET` to a private, sufficiently long secret outside local development.

Set `JWT_SECRET` to a private, sufficiently long secret outside local development. Run the test suite with `./mvnw test` (Windows: `mvnw.cmd test`). Tests use an in-memory H2 database and do not require Docker or MySQL.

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
docker-compose.yml   Local MySQL service
data/                File-backed local H2 database (git-ignored)
```
