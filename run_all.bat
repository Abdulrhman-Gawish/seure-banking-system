@echo off
TITLE Secure Banking System Runner

echo [1/6] Starting Auth Service...
start "Auth Service" cmd /k "cd auth-service && npm start"

echo [2/6] Starting User Service...
start "User Service" cmd /k "cd user-service && npm start"

echo [3/6] Starting Account Service...
start "Account Service" cmd /k "cd account-service && npm start"

echo [4/6] Starting Transaction Service...
start "Transaction Service" cmd /k "cd transaction-service && npm start"

echo [5/6] Starting Email Worker...
start "Email Worker" cmd /k "cd email-worker && npm start"

echo [6/6] Starting Frontend...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo All services are starting in separate windows.
pause
