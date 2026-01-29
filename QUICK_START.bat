@echo off
cls
echo.
echo ========================================
echo Mount Zion Connect - Quick Start
echo ========================================
echo.

REM Check prerequisites
echo Checking prerequisites...
where node >nul 2>nul
if errorlevel 1 (
    echo ❌ Node.js not installed
    echo Download: https://nodejs.org/
    pause
    exit /b 1
)

where mysql >nul 2>nul
if errorlevel 1 (
    echo ⚠️  MySQL not found in PATH
    echo Make sure MySQL is installed and running
)

echo ✅ Prerequisites checked
echo.

REM Install dependencies
echo Installing dependencies...
call npm install
if errorlevel 1 (
    echo ❌ npm install failed
    pause
    exit /b 1
)
echo ✅ Dependencies installed
echo.

REM Database setup
echo Setting up database...
mysql -u root -p < setup.sql
if errorlevel 1 (
    echo ⚠️  Database setup may have issues
    echo Verify MySQL credentials in .env.local
)
echo ✅ Database setup complete
echo.

REM Start app
echo.
echo ========================================
echo ✅ Starting Mount Zion Connect...
echo ========================================
echo.
echo Open browser: http://localhost:3000
echo.
echo Default Credentials:
echo Email: admin@mountzion.edu
echo Password: Admin@2024#Secure
echo.
echo ========================================
echo.

call npm run dev
pause
