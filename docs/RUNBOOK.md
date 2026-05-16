# Secure Banking System Runbook

## Prerequisites

- Docker Desktop
- Docker Compose
- PowerShell on Windows

## Start The Project

From the project root:

```powershell
docker compose up --build -d
```

Open the frontend:

```text
http://localhost
```

HTTPS is also configured:

```text
https://localhost
```

For local development, `http://localhost` is easier because the generated certificate is self-signed.

## Stop The Project

```powershell
docker compose down
```

To remove all database/RabbitMQ/Grafana volumes:

```powershell
docker compose down -v
```

## Required Local Files

Root `.env` must contain:

```text
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
INTERNAL_SERVICE_KEY=
FILE_ENCRYPTION_KEY=
AUTH_DB_PASSWORD=
USER_DB_PASSWORD=
ACCOUNT_DB_PASSWORD=
TRANSACTION_DB_PASSWORD=
RABBITMQ_PASSWORD=
GRAFANA_ADMIN_PASSWORD=
RESEND_API_KEY=
FROM_EMAIL=
```

Note: `FROM_EMAIL` is also exported as `EMAIL_FROM` for compatibility with legacy worker configs.

TLS files are expected here:

```text
nginx/certs/tls.crt
nginx/certs/tls.key
```

For local development, a self-signed certificate is acceptable.

## Create A Test User

In the frontend:

1. Go to `http://localhost/register`.
2. Use a password with at least 8 characters, uppercase, lowercase, and a number.
3. After registration, the user profile and account are created asynchronously.
4. The account starts as `PENDING`.

Example:

```text
Full name: Ahmed Hassan
Email: ahmed@bank.eg
Password: Ahmed1234
```

## Create A Test Admin

1. Register a normal user through the UI.
2. Promote that user in `auth-db`:

```powershell
$email = "admin@example.com"
$sql = "UPDATE `"User`" SET role='ADMIN' WHERE email='$email';"
$sql | docker compose exec -T auth-db psql -U banking_auth -d auth_db
```

3. Log out and log in again with that account so the JWT contains `ADMIN`.
4. Go to:

```text
http://localhost/admin
```

## Admin Review Flow

1. Admin opens `http://localhost/admin`.
2. Admin sees `PENDING` accounts.
3. Admin selects an account to view the user/KYC profile.
4. Approve sets:
   - account-service account status to `ACTIVE`
   - user-service profile status to `ACTIVE`
5. Reject sets:
   - account-service account status to `SUSPENDED`
   - user-service profile status to `SUSPENDED`

## Banking Flow

Banking features require an `ACTIVE` account.

After admin approval:

1. User logs in.
2. User opens dashboard/account page.
3. User can deposit, withdraw, transfer, and view transaction history.

## Useful Commands

Check containers:

```powershell
docker compose ps
```

View service logs:

```powershell
docker compose logs --tail=100 auth-service
docker compose logs --tail=100 user-service
docker compose logs --tail=100 account-service
docker compose logs --tail=100 transaction-service
docker compose logs --tail=100 nginx
```

Rebuild one service:

```powershell
docker compose up --build -d transaction-service
docker compose restart nginx
```

Run frontend build locally:

```powershell
cd frontend
npm run build
```

## Troubleshooting

### Browser Shows Certificate Error

Use:

```text
http://localhost
```

The HTTPS certificate is self-signed for local development.

### Dashboard Or Transactions Fail

Check:

```powershell
docker compose logs --tail=100 transaction-service account-service nginx
```

Common causes:

- user account is still `PENDING`
- account-service or transaction-service is still starting
- transaction-service cannot reach account-service

### User Cannot Transact

Verify:

- account status is `ACTIVE`
- profile status is `ACTIVE`
- JWT belongs to the account owner

### Admin Page Says Unauthorized

The user must have `ADMIN` role in `auth-db`, then log in again to receive a new JWT.

### RabbitMQ Events Not Creating Accounts/Profile

Check consumers:

```powershell
docker compose logs --tail=100 user-service account-service rabbitmq
```

Registration publishes `user.created`; user-service and account-service consume that event.
