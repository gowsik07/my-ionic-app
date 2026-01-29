#!/bin/bash

echo ""
echo "========================================"
echo "Mount Zion Connect - Android Build"
echo "========================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first."
    exit 1
fi

# Check Java
if ! command -v java &> /dev/null; then
    echo "❌ Java not found. Please install Java JDK 11+ first."
    exit 1
fi

echo "✅ Checking prerequisites..."
echo ""

# Step 1: Install dependencies
echo "📦 Step 1: Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ npm install failed"
    exit 1
fi
echo "✅ Dependencies installed"
echo ""

# Step 2: Build web app
echo "🏗️ Step 2: Building web app..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi
npm run export
if [ $? -ne 0 ]; then
    echo "❌ Export failed"
    exit 1
fi
echo "✅ Web app built"
echo ""

# Step 3: Add Android if needed
if [ ! -d "android" ]; then
    echo "📱 Step 3: Adding Android platform..."
    npx cap add android
    if [ $? -ne 0 ]; then
        echo "❌ Failed to add Android"
        exit 1
    fi
    echo "✅ Android platform added"
else
    echo "✅ Android platform already exists"
fi
echo ""

# Step 4: Sync files
echo "🔄 Step 4: Syncing files..."
npx cap sync android
if [ $? -ne 0 ]; then
    echo "❌ Sync failed"
    exit 1
fi
echo "✅ Files synced"
echo ""

# Step 5: Build APK
echo "🔨 Step 5: Building APK..."
cd android
./gradlew assembleDebug
if [ $? -ne 0 ]; then
    echo "❌ APK build failed"
    cd ..
    exit 1
fi
cd ..
echo "✅ APK built successfully"
echo ""

# Output
echo "========================================"
echo "✅ BUILD COMPLETE!"
echo "========================================"
echo ""
echo "📱 APK Location:"
echo "android/app/build/outputs/apk/debug/app-debug.apk"
echo ""
echo "📋 Next Steps:"
echo "1. Copy the APK file to your phone"
echo "2. Enable 'Unknown Sources' in phone settings"
echo "3. Tap the APK to install"
echo ""
echo "OR connect phone via USB and run:"
echo "  adb install android/app/build/outputs/apk/debug/app-debug.apk"
echo ""
