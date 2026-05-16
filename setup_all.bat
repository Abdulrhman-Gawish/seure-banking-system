@echo off
TITLE Secure Banking System - Full Setup and Run
SETLOCAL EnableDelayedExpansion

echo ==========================================
echo   Secure Banking System - Full Setup
echo ==========================================

:: 1. Shared Library
echo.
echo [1/6] Installing Shared Library dependencies...
cd shared
call npm install
cd ..

:: 2. Microservices
for %%d in (auth-service user-service account-service transaction-service) do (
    echo.
    echo Setting up %%d...
    cd %%d
    echo Installing dependencies...
    call npm install
    if exist prisma (
        echo Generating Prisma client...
        call npx prisma generate
    )
    cd ..
)

:: 3. Worker
echo.
echo [5/6] Setting up Email Worker...
cd email-worker
call npm install
cd ..

:: 4. Frontend
echo.
echo [6/6] Setting up Frontend...
cd frontend
call npm install
cd ..

echo.
echo ==========================================
echo   Setup Complete! Starting all services...
echo ==========================================

:: 5. Start Services
echo Starting Auth Service...
start "Auth Service" cmd /k "cd auth-service && npm start"

echo Starting User Service...
start "User Service" cmd /k "cd user-service && npm start"

echo Starting Account Service...
start "Account Service" cmd /k "cd account-service && npm start"

echo Starting Transaction Service...
start "Transaction Service" cmd /k "cd transaction-service && npm start"

echo Starting Email Worker...
start "Email Worker" cmd /k "cd email-worker && npm start"

echo Starting Frontend...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo All services are starting in separate windows.
pause