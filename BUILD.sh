#!/bin/bash

# Build for mobile
echo "🔨 Building Mount Zion Connect Mobile App..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build web app
echo "🏗️ Building web app..."
npm run build
npm run export

# Add platforms if not exists
if [ ! -d "android" ]; then
  echo "📱 Adding Android platform..."
  npx cap add android
fi

if [ ! -d "ios" ]; then
  echo "🍎 Adding iOS platform..."
  npx cap add ios
fi

# Sync files
echo "🔄 Syncing files..."
npx cap sync

echo "✅ Build complete!"
echo ""
echo "Next steps:"
echo "1. Android: npm run build:android"
echo "2. iOS: npm run build:ios"
echo "3. PWA: Open in browser and install from menu"
