@echo off
echo ========================================
echo   Alumni Networking Platform
echo ========================================
echo.

echo Installing dependencies...
call npm run install:all

echo.
echo Starting the application...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.

start "Backend Server" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak > nul
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo Both servers are starting...
echo Press any key to exit...
pause > nul