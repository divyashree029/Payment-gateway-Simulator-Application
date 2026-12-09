<img width="1902" height="890" alt="image" src="https://github.com/user-attachments/assets/5672488e-cc2c-430c-a9bd-d7d5e3c94712" /># 💳 Payment Gateway Simulator

<p align="center">
  <strong>A backend-focused payment processing system built with Java 21 and Spring Boot.</strong>
  <br/>
  Simulating core payment workflows inspired by platforms like Razorpay and Stripe.
  <br/><br/>
  <a href="https://payment-gateway-simulator-application-3.onrender.com/">🚀 Live Demo</a> ·
  <a href="https://github.com/divyashree029/Payment-gateway-Simulator-Application">📂 GitHub Repository</a>
</p>

---

## 📌 Overview

The **Payment Gateway Simulator** is a backend-focused application designed to simulate the core operations of a payment management system.

Built using Java and Spring Boot, it provides secure REST APIs for user authentication, payment creation, payment tracking, and refund management.

The application demonstrates practical backend engineering concepts, including:

- RESTful API development
- JWT-based authentication and authorization
- Role-based access control
- Layered application architecture
- Relational database integration
- Transaction and payment record management
- Input validation and centralized exception handling

> **Disclaimer:** This is an educational payment simulation. It does not connect to real banking systems or payment providers and does not process actual monetary transactions.

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Authentication | User registration and login using JWT |
| 🛡️ Authorization | Role-based access for Merchants and Admins |
| 💳 Payment Management | Create, retrieve, and manage payment records |
| 📊 Payment Tracking | Paginated payment retrieval |
| ↩️ Refund Management | Request refunds for eligible successful payments |
| 🔒 Password Security | BCrypt password hashing |
| ✅ Input Validation | Validates incoming API requests |
| ⚠️ Exception Handling | Centralized and consistent error responses |
| 🗄️ Database Persistence | Spring Data JPA and Hibernate |
| 🖥️ Responsive UI | Web interface for interacting with the simulator |

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Language | Java 21 |
| Backend Framework | Spring Boot |
| API Development | REST APIs |
| Security | Spring Security, JWT, BCrypt |
| ORM | Spring Data JPA, Hibernate |
| Databases | MySQL 8, H2, PostgreSQL for Render deployment |
| Build Tool | Maven |
| Containerization | Docker, Docker Compose |
| Frontend | HTML, CSS, JavaScript |
| Testing | JUnit, Spring Boot Test |
| Deployment | Render |

### Layer Responsibilities

| Layer | Responsibility |
|---|---|
| Controller | Handles HTTP requests and API responses |
| Service | Implements business logic and payment operations |
| Repository | Handles database operations using Spring Data JPA |
| Entity | Represents database models |
| DTO | Manages request and response objects |
| Security | Implements JWT authentication and role-based authorization |
| Exception | Handles application errors centrally |

## 🔄 Payment Management Workflow

1. A user registers or logs in.
2. The application validates credentials and issues a JWT.
3. The client includes the JWT in subsequent authenticated requests.
4. The payment API validates the incoming request.
5. The service layer executes the requested payment operation.
6. Payment records are persisted using Spring Data JPA.
7. Users can retrieve payment records and request eligible refunds.

## 🔐 Authentication & Authorization

Security is implemented using **Spring Security and JSON Web Tokens (JWT)**.

- Secure user registration and login.
- BCrypt password hashing.
- JWT-based authentication for protected endpoints.
- Role-based authorization for restricted operations.

### Available Roles

| Role | Permissions |
|---|---|
| `MERCHANT` | Payment creation and listing |
| `ADMIN` | Administrative operations |

Newly registered users are assigned the `MERCHANT` role.

## 🔌 REST API Reference

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Retrieve authenticated user profile |

### Payment APIs

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/payments` | Create a payment |
| `GET` | `/api/payments` | Retrieve paginated payments |
| `GET` | `/api/payments/{id}` | Retrieve payment by ID |
| `PUT` | `/api/payments/{id}/status` | Update payment status |
| `POST` | `/api/payments/{id}/refunds` | Request a refund |

**Authorization:** Protected endpoints require a valid JWT token.

## 🚀 Getting Started

### Prerequisites

Make sure you have:

- Java 21 or later
- Maven or Maven Wrapper
- Git
- Docker Desktop (for MySQL setup)

### 1. Clone the Repository

```bash
git clone https://github.com/divyashree029/Payment-gateway-Simulator-Application.git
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

Run the Spring Boot application:

**Windows:**

```bash
mvnw.cmd spring-boot:run
```

**macOS / Linux:**

```bash
./mvnw spring-boot:run
```

## ☁️ Deployment

The application is deployed using **Render**.

- **Backend:** Spring Boot application running as a Render Web Service.
- **Database:** Render PostgreSQL.
- **Runtime:** Docker.
- **Configuration:** Environment variables for database connectivity and JWT security.

### Live Application

🔗 https://payment-gateway-simulator-application-3.onrender.com/

> The free Render PostgreSQL database is intended for testing and prototyping and has a limited lifetime. Availability of the live application depends on the hosting service and database.

## ⚙️ Configuration & Security

Application configuration is managed through environment variables.

| Variable | Purpose |
|---|---|
| `SPRING_DATASOURCE_URL` | JDBC database connection URL |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key used for JWT signing |
| `PORT` | Application server port provided by Render |

**Security best practices:**

- Never commit database credentials or JWT secrets.
- Use strong, randomly generated JWT secrets.
- Store sensitive configuration in deployment environment variables.
- Avoid exposing production credentials in logs or source code.

## 📸 Application Screenshots

<img width="1902" height="947" alt="image" src="https://github.com/user-attachments/assets/c655e5f2-5eb9-40a3-b674-8c37176123e7" />
<img width="1902" height="890" alt="image" src="https://github.com/user-attachments/assets/654bc1d0-0da7-460c-8b95-309e9eb0479a" />
<img width="1912" height="893" alt="image" src="https://github.com/user-attachments/assets/240fdeb8-d54e-43cf-be09-6d0c75e5b149" />
<img width="1908" height="943" alt="image" src="https://github.com/user-attachments/assets/6d682ca9-7b87-4c45-b76e-e6ba55640d22" />
<img width="1908" height="945" alt="image" src="https://github.com/user-attachments/assets/41d63105-42d8-43ab-818a-23377c49cf76" />

## 🎯 Learning Outcomes

Through this project, I explored and implemented:

- Designing RESTful APIs using Spring Boot.
- Implementing JWT authentication and authorization.
- Understanding Spring Security and role-based access control.
- Applying layered architecture and separation of concerns.
- Integrating relational databases using Spring Data JPA.
- Managing persistent payment records.
- Implementing centralized exception handling and request validation.
- Containerizing applications and databases using Docker.
- Deploying a backend application using Render.

## 👩‍💻 Author

**T C Divya Shree**

---

<p align="center">
  ⭐ If you find this project interesting, consider giving the repository a star!
</p>
