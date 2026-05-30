# Mini Core Banking System

A full-stack Microservices-based Core Banking System built with Java Spring Boot and React. Simulates real banking operations — account management, deposits, withdrawals, fund transfers, and notifications.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3.2.5 |
| Architecture | Microservices |
| Service Discovery | Netflix Eureka |
| API Gateway | Spring Cloud Gateway |
| Service Communication | OpenFeign (Feign Client) |
| Auth | JWT (Access + Refresh Token) |
| Database | MySQL 8 (separate DB per service) |
| ORM | Spring Data JPA / Hibernate |
| Frontend | React 18, React Router v6 |
| HTTP Client | Axios (JWT interceptor + auto-refresh) |

---

## Microservices Architecture

```
React Frontend (3000)
       │
       ▼ Axios
API Gateway (8080)  ← Single entry point
       │
  ┌────┼────────┬─────────────┐
  ▼    ▼        ▼             ▼
Auth  Account  Transaction  Notification
(8081) (8082)    (8083)       (8084)
  │      │          │            │
MySQL  MySQL      MySQL        MySQL
auth_  account_  transaction_  notification_
db     db        db            db

All services register with → Eureka Server (8761)
```

---

## Services

| Service | Port | Database | Description |
|---|---|---|---|
| Eureka Server | 8761 | — | Service registry & discovery |
| API Gateway | 8080 | — | Single entry point, routing |
| Auth Service | 8081 | banking_auth_db | Register, Login, JWT |
| Account Service | 8082 | banking_account_db | Accounts, Balance |
| Transaction Service | 8083 | banking_transaction_db | Deposit, Withdraw, Transfer |
| Notification Service | 8084 | banking_notification_db | In-app notifications |
| Frontend | 3000 | — | React UI |

---

## Prerequisites

- Java 17+
- Maven 3.8+
- MySQL 8.0+
- Node.js 18+
- npm 9+

---

## Database Setup

All databases are **auto-created** on first run.
Make sure MySQL is running on `localhost:3306` with:
```
Username: root
Password: root
```

Databases created automatically:
- `banking_auth_db`
- `banking_account_db`
- `banking_transaction_db`
- `banking_notification_db`

---

## How to Run — Step by Step

> ⚠️ Start services IN ORDER — Eureka first, then others

### 1. Eureka Server (Start First)
```bash
cd C:\Bank\eureka-server
mvn clean install -DskipTests
mvn spring-boot:run
```
Open: http://localhost:8761

### 2. API Gateway
```bash
cd C:\Bank\api-gateway
mvn clean install -DskipTests
mvn spring-boot:run
```

### 3. Auth Service
```bash
cd C:\Bank\auth-service
mvn clean install -DskipTests
mvn spring-boot:run
```

### 4. Account Service
```bash
cd C:\Bank\account-service
mvn clean install -DskipTests
mvn spring-boot:run
```

### 5. Transaction Service
```bash
cd C:\Bank\transaction-service
mvn clean install -DskipTests
mvn spring-boot:run
```

### 6. Notification Service
```bash
cd C:\Bank\notification-service
mvn clean install -DskipTests
mvn spring-boot:run
```

### 7. Frontend
```bash
cd C:\Bank\frontend
npm install
npm start
```
Open: http://localhost:3000

---

## Default Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@bank.com | Admin@123 |
| Staff | staff@bank.com | Staff@123 |
| Customer | customer@bank.com | Customer@123 |

---

## Features

### Customer
- Open new bank account (Savings / Current / Fixed Deposit)
- View all my accounts with balances
- Deposit money
- Withdraw money
- Transfer funds to another account
- View transaction history
- Receive in-app notifications

### Staff
- All customer features
- View all accounts

### Admin
- View all accounts across all users
- View all transactions
- Deactivate accounts
- Full notification access

---

## API Endpoints (via API Gateway port 8080)

### Auth
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
GET  /api/auth/validate
```

### Accounts
```
POST /api/accounts              ← open account
GET  /api/accounts/my           ← my accounts
GET  /api/accounts/{id}
GET  /api/accounts/number/{accountNumber}
PUT  /api/accounts/{accountNumber}/deposit
PUT  /api/accounts/{accountNumber}/withdraw
GET  /api/accounts              ← all (ADMIN)
PUT  /api/accounts/{id}/deactivate  ← (ADMIN)
```

### Transactions
```
POST /api/transactions/deposit
POST /api/transactions/withdraw
POST /api/transactions/transfer
GET  /api/transactions/my
GET  /api/transactions/account/{accountNumber}
GET  /api/transactions/{id}
GET  /api/transactions          ← all (ADMIN)
```

### Notifications
```
POST /api/notifications/send    ← internal use
GET  /api/notifications/my
GET  /api/notifications/unread-count
PUT  /api/notifications/{id}/read
PUT  /api/notifications/read-all
GET  /api/notifications         ← all (ADMIN)
```

---

## JWT Flow

```
1. POST /api/auth/login → accessToken (15min) + refreshToken (7 days)
2. Axios attaches: Authorization: Bearer <accessToken>
3. API Gateway routes to correct service
4. Each service validates JWT independently (same secret)
5. On 401 → Axios auto-calls /auth/refresh → retries request
```

---

## Feign Client Communication

```
Transaction Service ──Feign──► Account Service  (deposit/withdraw balance)
Account Service     ──Feign──► Notification Service (send alerts)
Transaction Service ──Feign──► Notification Service (send alerts)
```

---

## Project Structure

```
C:\Bank\
├── eureka-server/       ← Service registry
├── api-gateway/         ← API Gateway
├── auth-service/        ← Authentication & JWT
├── account-service/     ← Account management
├── transaction-service/ ← Transactions
├── notification-service/← Notifications
├── frontend/            ← React UI
├── .gitignore
└── README.md
```

---

## Pushing to GitHub

```bash
cd C:\Bank
git init
git add .
git commit -m "Initial commit: Mini Core Banking System - Microservices"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mini-core-banking.git
git push -u origin main
```

---

## Open in IntelliJ

Open each service as a **separate Maven project** in IntelliJ:
- File → Open → Select `C:\Bank\auth-service` (for example)
- Right-click `pom.xml` → Add as Maven Project
- Repeat for each service

For Frontend: Open `C:\Bank\frontend` in VS Code
