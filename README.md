# 💳 Payment Gateway Simulator

A backend-focused **Payment Gateway Simulator** built using Java and Spring Boot, inspired by payment platforms like Razorpay and Stripe.

The application simulates the core payment management workflow, allowing users to register, authenticate, create payments, track payment records, and request refunds through secure REST APIs.

It combines Spring Boot REST APIs, JWT-based authentication, role-based authorization, relational database persistence, and a responsive web interface.

> **Note:** This is an educational payment simulation. It does not integrate with real banking systems, payment providers, or process actual monetary transactions.

---

## ✨ Key Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Role-Based Authorization:** Separate access permissions for Merchant and Admin roles.
- **Payment Management:** Create, retrieve, and manage payment records.
- **Payment Tracking:** View paginated payment records.
- **Refund Management:** Request refunds for eligible successful payments.
- **Secure Password Storage:** BCrypt password hashing.
- **Input Validation:** Request validation to ensure data integrity.
- **Centralized Exception Handling:** Consistent API error responses.
- **Database Persistence:** MySQL integration with Spring Data JPA and Hibernate.
- **Local Development:** Docker Compose support for MySQL and file-backed H2 configuration for local development.
- **Responsive UI:** Simple web interface for interacting with the payment simulator.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Language | Java 21 |
| Backend | Spring Boot |
| API | RESTful APIs |
| Security | Spring Security, JWT, BCrypt |
| ORM | Spring Data JPA, Hibernate |
| Database | MySQL 8, H2 |
| Build Tool | Maven |
| Containerization | Docker, Docker Compose |
| Frontend | HTML, CSS, JavaScript |
| Testing | JUnit, Spring Boot Test |

---

### Layer Responsibilities

| Layer | Responsibility |
|---|---|
| Controller | Handles HTTP requests and API responses |
| Service | Contains business logic and payment operations |
| Repository | Performs database operations using Spring Data JPA |
| Entity | Represents database models |
| DTO | Handles request and response data |
| Security | Handles JWT authentication and role-based authorization |
| Exception | Provides centralized exception handling |

---

## 🔄 Payment Management Workflow

The application provides an API-driven payment management workflow.

1. A user registers or logs in.
2. The application authenticates the user and issues a JWT.
3. The client sends authenticated requests using the JWT.
4. The payment API validates the request.
5. The service layer processes the payment management operation.
6. Payment information is persisted through Spring Data JPA.
7. The client can retrieve payment records and request eligible refunds.

---

## 🔐 Authentication & Authorization

Security is implemented using Spring Security and JSON Web Tokens (JWT).

- Users authenticate through registration and login APIs.
- Passwords are securely hashed using BCrypt.
- JWT tokens are used to authenticate subsequent requests.
- Role-based authorization restricts access to protected operations.

**Available roles:**

| Role | Access |
|---|---|
| MERCHANT | Payment creation and listing |
| ADMIN | Administrative operations |

New registrations are assigned the MERCHANT role.

---

## 🔌 REST API Reference

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate and receive JWT |
| GET | `/api/auth/me` | Retrieve authenticated user profile |

### Payment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/payments` | Create a payment |
| GET | `/api/payments` | Retrieve paginated payments |
| GET | `/api/payments/{id}` | Retrieve payment by ID |
| PUT | `/api/payments/{id}/status` | Update payment status |
| POST | `/api/payments/{id}/refunds` | Request a refund |

**Authentication:** Protected endpoints require a valid JWT token.

---

## ⚙️ Getting Started

### Prerequisites

Make sure you have the following installed:

- Java 21 or later
- Maven (or use the included Maven wrapper)
- Git
- Docker Desktop (for MySQL setup)

### 1. Clone the Repository

```bash
git clone https://github.com/divyashree029/Payment-gateway-Simulator-Application.git
```

```bash
cd Payment-gateway-Simulator-Application
```

### 2. Run Using H2 Database

The application supports a file-backed H2 database for local development.

**Windows:**

```bash
mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

**macOS / Linux:**

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

### 3. Run Using MySQL with Docker

Start the MySQL container:

```bash
docker compose up -d
```

Start the Spring Boot application:

**Windows:**

```bash
mvnw.cmd spring-boot:run
```

**macOS / Linux:**

```bash
./mvnw spring-boot:run
```
---

## 🔒 Configuration & Security Notes

For local development, the Docker Compose file contains the MySQL development credentials.

For other environments:

- Configure database credentials through environment variables.
- Set `DB_PASSWORD` according to your database configuration.
- Configure a private, sufficiently long `JWT_SECRET`.
- Never commit production credentials, secrets, or sensitive configuration files.

---

## 🎯 Learning Outcomes

This project helped explore and implement practical backend engineering concepts:

- Designing RESTful APIs using Spring Boot.
- Implementing JWT-based authentication.
- Understanding Spring Security and role-based access control.
- Structuring applications using layered architecture.
- Integrating relational databases using Spring Data JPA.
- Managing transactions and persistent payment records.
- Implementing centralized exception handling and validation.
- Running database services using Docker Compose.
- Writing and executing backend tests.

---

## 👩‍💻 Author

**T C Divya Shree**

---

⭐ If you find this project interesting, consider giving the repository a star!
