@echo off
echo.
echo ========================================
echo Mount Zion Connect - Android Build
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if errorlevel 1 (
    echo ❌ Node.js not found. Please install Node.js first.
    pause
    exit /b 1
)

REM Check if Java is installed
where java >nul 2>nul
if errorlevel 1 (
    echo ❌ Java not found. Please install Java JDK 11+ first.
    pause
    exit /b 1
)

echo ✅ Checking prerequisites...
echo.

REM Step 1: Install dependencies
echo 📦 Step 1: Installing dependencies...
call npm install
if errorlevel 1 (
    echo ❌ npm install failed
    pause
    exit /b 1
)
echo ✅ Dependencies installed
echo.

REM Step 2: Build web app
echo 🏗️ Step 2: Building web app...
call npm run build
if errorlevel 1 (
    echo ❌ Build failed
    pause
    exit /b 1
)
call npm run export
if errorlevel 1 (
    echo ❌ Export failed
    pause
    exit /b 1
)
echo ✅ Web app built
echo.

REM Step 3: Check if Android folder exists
if not exist "android" (
    echo 📱 Step 3: Adding Android platform...
    call npx cap add android
    if errorlevel 1 (
        echo ❌ Failed to add Android
        pause
        exit /b 1
    )
    echo ✅ Android platform added
) else (
    echo ✅ Android platform already exists
)
echo.

REM Step 4: Sync files
echo 🔄 Step 4: Syncing files...
call npx cap sync android
if errorlevel 1 (
    echo ❌ Sync failed
    pause
    exit /b 1
)
echo ✅ Files synced
echo.

REM Step 5: Build APK
echo 🔨 Step 5: Building APK...
cd android
call gradlew.bat assembleDebug
if errorlevel 1 (
    echo ❌ APK build failed
    cd ..
    pause
    exit /b 1
)
cd ..
echo ✅ APK built successfully
echo.

REM Output location
echo ========================================
echo ✅ BUILD COMPLETE!
echo ========================================
echo.
echo 📱 APK Location:
echo android\app\build\outputs\apk\debug\app-debug.apk
echo.
echo 📋 Next Steps:
echo 1. Copy the APK file to your phone
echo 2. Enable "Unknown Sources" in phone settings
echo 3. Tap the APK to install
echo.
echo OR connect phone via USB and run:
echo   adb install android\app\build\outputs\apk\debug\app-debug.apk
echo.
pause
