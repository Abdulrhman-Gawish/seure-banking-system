# Secure Banking System Design

## Overview

This project is a secure distributed banking system built with independent Node.js microservices, PostgreSQL databases, RabbitMQ asynchronous messaging, an NGINX API gateway, and a React frontend.

The core business rule is:

1. A user registers.
2. Auth service creates the identity.
3. User service creates a KYC profile with `PENDING` status.
4. Account service creates a bank account with `PENDING` status.
5. Admin reviews the user/profile/account.
6. Admin approves or rejects.
7. Only `ACTIVE` accounts can perform banking transactions.

## Runtime Architecture

```mermaid
flowchart LR
  Browser["React Frontend"] --> Gateway["NGINX API Gateway"]
  Gateway --> Auth["auth-service"]
  Gateway --> User["user-service"]
  Gateway --> Account["account-service"]
  Gateway --> Tx["transaction-service"]

  Auth --> AuthDb[("auth-db PostgreSQL")]
  User --> UserDb[("user-db PostgreSQL")]
  Account --> AccountDb[("account-db PostgreSQL")]
  Tx --> TxDb[("transaction-db PostgreSQL")]

  Auth --> Rabbit["RabbitMQ"]
  Rabbit --> User
  Rabbit --> Account
  Tx --> Rabbit
  Tx -- internal key --> Account

  Prometheus["Prometheus"] --- Grafana["Grafana"]
```

## Services

| Service | Responsibility |
| --- | --- |
| `frontend` | React user/admin interface. |
| `nginx` | API gateway, local HTTP/HTTPS entrypoint, rate limiting, security headers, reverse proxy. |
| `auth-service` | Register/login/logout, JWT access tokens, refresh token issuance, password hashing. |
| `user-service` | User KYC profile, activation status, secure upload storage metadata, admin KYC status history. |
| `account-service` | Bank account lifecycle, balance changes, account audit logs, idempotent account creation from events. |
| `transaction-service` | Deposits, withdrawals, transfers, transaction history, ownership checks. |
| `email-worker` | Consumes transaction notification events. |
| `RabbitMQ` | Async event bus for registration/account/profile and transaction notifications. |

## Data Ownership

Each service owns its database:

- Auth data: `auth-db`
- User/KYC data: `user-db`
- Account/balance/audit data: `account-db`
- Transaction data: `transaction-db`

Cross-service reads and writes happen through service APIs or events, not shared database tables.

## Security Controls

- Passwords use bcrypt.
- JWT access tokens protect user-facing APIs.
- Admin APIs require `ADMIN` role.
- Internal account-service endpoints require `x-internal-service-key`.
- NGINX applies rate limiting and security headers.
- Services validate input with Zod schemas.
- Error responses avoid stack traces.
- Logs redact passwords, tokens, cookies, and internal keys.
- Transaction APIs verify account ownership.
- Banking transactions require `ACTIVE` account status.
- KYC uploads are validated by MIME type and magic bytes, encrypted with AES-256-GCM, and hashed with SHA-256.

## Main Flows

### Registration

```mermaid
sequenceDiagram
  participant UI as Frontend
  participant Auth as Auth Service
  participant MQ as RabbitMQ
  participant User as User Service
  participant Account as Account Service

  UI->>Auth: POST /auth/register
  Auth->>Auth: bcrypt password
  Auth->>MQ: publish user.created
  MQ->>User: create UserProfile PENDING
  MQ->>Account: create BankAccount PENDING
  Auth-->>UI: JWT tokens + user
```

### Admin Approval

```mermaid
sequenceDiagram
  participant Admin as Admin UI
  participant Account as Account Service
  participant User as User Service

  Admin->>Account: GET /accounts?status=PENDING
  Admin->>User: GET /users/:userId/profile
  Admin->>Account: PATCH /accounts/:id/status ACTIVE
  Admin->>User: PATCH /admin/users/:id/status ACTIVE
```

### Deposit

```mermaid
sequenceDiagram
  participant UI as Frontend
  participant Tx as Transaction Service
  participant Account as Account Service
  participant MQ as RabbitMQ

  UI->>Tx: POST /transactions/deposit
  Tx->>Account: GET /accounts/:id/internal
  Account-->>Tx: account with authUserId/status
  Tx->>Tx: verify ownership and ACTIVE status
  Tx->>Account: PATCH /accounts/:id/balance with internal key
  Tx->>MQ: publish transaction event
  Tx-->>UI: completed transaction
```

## Important API Routes

| Route | Service | Access |
| --- | --- | --- |
| `POST /auth/register` | Auth | Public |
| `POST /auth/login` | Auth | Public |
| `POST /auth/refresh` | Auth | Public |
| `GET /users/profile` | User | User JWT |
| `PUT /users/profile` | User | User JWT |
| `POST /users/profile/kyc-document` | User | User JWT |
| `GET /accounts/me` | Account | User JWT |
| `GET /accounts?status=PENDING` | Account | Admin JWT |
| `PATCH /accounts/:id/status` | Account | Admin JWT |
| `GET /transactions/:accountId` | Transaction | Owner JWT |
| `POST /transactions/deposit` | Transaction | Owner JWT + ACTIVE account |
| `POST /transactions/withdraw` | Transaction | Owner JWT + ACTIVE account |
| `POST /transactions/transfer` | Transaction | Owner JWT + ACTIVE sender/receiver |

## Known Production Enhancements

- Store hashed rotating refresh tokens with reuse detection.
- Add OAuth/OIDC login with PKCE.
- Add OpenTelemetry metrics and tracing.
- Replace direct balance mutation with double-entry ledger postings.
- Use Docker/Kubernetes secrets instead of `.env`.
- Add mTLS or signed service tokens for service-to-service auth.
- Add CI for tests, migration checks, dependency audit, SAST, and container scanning.
