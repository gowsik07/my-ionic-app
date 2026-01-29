# Mount Zion Connect - Mobile App Build Guide

## Prerequisites

### For Android
- Java Development Kit (JDK) 11+
- Android Studio
- Android SDK (API 31+)
- Gradle

### For iOS
- macOS 12+
- Xcode 14+
- CocoaPods
- iOS 14+

## Installation Steps

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Build Web App

\`\`\`bash
npm run build
npm run export
\`\`\`

### 3. Add Capacitor Platforms

\`\`\`bash
# For Android
npx cap add android

# For iOS
npx cap add ios
\`\`\`

### 4. Sync Files

\`\`\`bash
npx cap sync
\`\`\`

## Building Android APK

### Step 1: Generate Signing Key

\`\`\`bash
cd android
./gradlew signingReport
\`\`\`

### Step 2: Build APK

\`\`\`bash
cd android
./gradlew assembleRelease
\`\`\`

### Step 3: Sign APK

The APK will be at:
\`android/app/build/outputs/apk/release/app-release-unsigned.apk\`

Use Android Studio or jarsigner to sign it.

### Step 4: Install on Phone

\`\`\`bash
# Connect Android device with USB debugging enabled
adb install app-release.apk
\`\`\`

## Building iOS App

### Step 1: Open in Xcode

\`\`\`bash
xcode-select --install
open ios/App/App.xcworkspace
\`\`\`

### Step 2: Configure Signing

1. Open Xcode
2. Select Project > App
3. Go to Signing & Capabilities
4. Select your Team
5. Update Bundle Identifier to unique name

### Step 3: Build for Device

\`\`\`bash
cd ios/App
xcodebuild -workspace App.xcworkspace -scheme App -configuration Release -destination generic/platform=iOS
\`\`\`

## PWA Installation (Easiest Option)

### For Android (Chrome)

1. Open app in Chrome
2. Tap ⋮ (three dots) > "Install app"
3. Accept installation

### For iOS (Safari)

1. Open app in Safari
2. Tap Share > "Add to Home Screen"
3. Name it "Mount Zion"
4. Tap Add

## Distribution

### Google Play Store

1. Create Google Play Developer Account ($25)
2. Prepare signing key
3. Build release APK
4. Upload to Play Console
5. Wait for review (24-48 hours)

### Apple App Store

1. Create Apple Developer Account ($99/year)
2. Configure signing certificates
3. Build release IPA
4. Upload via App Store Connect
5. Wait for review (24-48 hours)

## Database Configuration

Update `.env.local` with your database:

\`\`\`env
DB_HOST=your_server_ip
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=mountzion_connect
NEXT_PUBLIC_API_URL=https://your-domain.com
\`\`\`

## Testing

### Local Testing

\`\`\`bash
npm run dev
# Open http://localhost:3000 on mobile
\`\`\`

### Device Testing (Android)

\`\`\`bash
adb install app-debug.apk
\`\`\`

### Device Testing (iOS)

Use Xcode to deploy to connected device

## Troubleshooting

### Android Build Issues

- Clear gradle cache: \`cd android && ./gradlew clean\`
- Update SDK: Open Android Studio SDK Manager
- Check Java version: \`java -version\`

### iOS Build Issues

- Update Xcode: \`xcode-select --install\`
- Clear DerivedData: \`rm -rf ~/Library/Developer/Xcode/DerivedData/*\`
- Pod update: \`cd ios && pod install --repo-update\`

### Database Connection

- Test connection: \`mysql -h host -u user -p database\`
- Check firewall rules
- Verify credentials in .env.local

## Support

For issues or questions, contact development team.
