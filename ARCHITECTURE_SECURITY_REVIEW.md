# Secure Distributed Banking System Review

## Current Architecture

- `auth-service`: registration, login, JWT access tokens, refresh token issuance, password changes.
- `user-service`: KYC/profile lifecycle, admin activation state, secure KYC document upload.
- `account-service`: account creation from RabbitMQ events, balance updates, account audit logs.
- `transaction-service`: transfer, deposit, withdraw, transaction history, internal calls to account service.
- `email-worker`: asynchronous RabbitMQ notification consumer.
- `shared`: common middleware, JWT, logging, validation, RabbitMQ, response helpers.
- `nginx`: HTTPS API gateway and frontend reverse proxy.
- `docker-compose.yml`: isolated service networks, Postgres per service, RabbitMQ, Prometheus, Grafana.

## Critical Findings Fixed

- Internal account mutation endpoints were protected only by user JWT authentication. They now require `x-internal-service-key` and are registered before public routes.
- Transaction service internal calls did not authenticate to account service. They now send a shared service key over the private Docker network.
- Transaction service referenced `logger` without importing it, which could crash failed transfer rollback paths.
- RabbitMQ consumers did not acknowledge successful messages. The shared consumer now acks on success and nacks to a DLQ on failure.
- Transaction eligibility allowed non-`ACTIVE` statuses such as `CLOSED` to slip through. Banking operations now require `ACTIVE`.
- Account balance mutation lacked schema validation and returned generic thrown errors. It now validates input and uses operational errors.
- Admin user/KYC status routes were stubs. They now list profiles, fetch profile history, change activation status, and write status history.
- File upload handling was missing. KYC uploads now enforce MIME and magic-byte validation, encrypt files with AES-256-GCM, and return SHA-256 integrity hashes.
- Logging could accidentally serialize sensitive fields. The shared logger now redacts passwords, JWTs, cookies, auth headers, and internal keys.
- Error responses now include request IDs while keeping stack traces out of clients outside development.

## Remaining Production Recommendations

- Replace stateless refresh tokens with hashed, rotating refresh tokens stored in a database or Redis with reuse detection.
- Add OAuth providers with PKCE and strict redirect URI allowlists.
- Add a dedicated audit-service or append-only audit table per service with tamper-evident hash chaining.
- Replace direct balance mutation with a ledger model using double-entry postings and idempotency keys per transaction request.
- Add OpenTelemetry metrics/traces and scrape real `/metrics` endpoints instead of only deploying the dashboard stack.
- Use managed secrets or Docker secrets, not `.env`, for production credentials.
- Use mTLS or signed short-lived service tokens for service-to-service authentication in production.
- Add CI checks for dependency audit, SAST, migration drift, linting, and integration tests.

## Suggested Folder Structure

```text
secure-banking-system/
  nginx/
  monitoring/
  shared/
    src/middlewares
    src/messaging
    src/utils
  auth-service/
    src/controllers
    src/repositories
    src/services
    src/validators
    prisma/
  user-service/
    src/controllers
    src/middlewares
    src/messaging
    src/validators
    prisma/
  account-service/
    src/controllers
    src/services
    src/messaging
    src/validators
    prisma/
  transaction-service/
    src/clients
    src/controllers
    src/services
    src/messaging
    src/validators
    prisma/
  email-worker/
  frontend/
```

## Runtime Notes

Create TLS files at `nginx/certs/tls.crt` and `nginx/certs/tls.key` before running the compose stack. For local development, a self-signed certificate is enough; production should use a trusted CA or managed load balancer certificate.

Copy `.env.example` to `.env` and replace every placeholder with strong random values before running:

```bash
docker compose up --build
```
