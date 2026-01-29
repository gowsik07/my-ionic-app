# Mount Zion Connect - Android Installation Guide

## Prerequisites

1. **Java Development Kit (JDK) 11+**
   - Download: https://www.oracle.com/java/technologies/downloads/
   - Set JAVA_HOME environment variable

2. **Android Studio**
   - Download: https://developer.android.com/studio
   - Install Android SDK API 31+

3. **Node.js & npm**
   - Download: https://nodejs.org/
   - Version 16+ recommended

4. **Android Device or Emulator**
   - Enable USB Debugging (Settings > Developer Options)
   - Min Android 7.0

## Build Steps (Automated)

### Windows
1. Open Command Prompt
2. Navigate to project folder
3. Run: `BUILD_APK.bat`
4. Wait for completion (~5-10 minutes)

### Mac/Linux
1. Open Terminal
2. Navigate to project folder
3. Run: `chmod +x BUILD_APK.sh && ./BUILD_APK.sh`
4. Wait for completion (~5-10 minutes)

## Build Steps (Manual)

### Step 1: Install Dependencies
\`\`\`bash
npm install
\`\`\`

### Step 2: Build Web Assets
\`\`\`bash
npm run build
npm run export
\`\`\`

### Step 3: Add Android Platform
\`\`\`bash
npx cap add android
\`\`\`

### Step 4: Sync Files
\`\`\`bash
npx cap sync android
\`\`\`

### Step 5: Build APK
\`\`\`bash
cd android
./gradlew assembleDebug
\`\`\`

**APK Location:** `android/app/build/outputs/apk/debug/app-debug.apk`

## Installation Methods

### Method 1: USB Cable (Recommended)

1. Connect Android phone via USB
2. Enable USB Debugging
3. Run: \`\`\`adb install android/app/build/outputs/apk/debug/app-debug.apk\`\`\`
4. App opens automatically

### Method 2: File Transfer

1. Copy APK to phone
2. Open File Manager on phone
3. Tap APK file
4. Accept permissions
5. Tap Install

### Method 3: Email/WhatsApp

1. Send APK file
2. Download on phone
3. Open Downloads
4. Tap APK
5. Install

## Initial Setup

1. **Database Configuration**
   - Enter database server IP
   - Enter credentials
   - Test connection

2. **User Login**
   - Use faculty/HOD/admin account
   - First login sets permissions

3. **Grant Permissions**
   - Allow Call Phone permission (for calling parents)
   - Allow Storage permission (for PDFs)

## Troubleshooting

### "Java not found"
- Install JDK 11+
- Set JAVA_HOME environment variable
- Restart Command Prompt

### "Android SDK not found"
- Install Android Studio
- Install SDK via Android Studio
- Set ANDROID_HOME environment variable

### "Gradle build failed"
\`\`\`bash
cd android
./gradlew clean
./gradlew assembleDebug
\`\`\`

### "APK not installing"
- Enable Unknown Sources in Settings
- Check Android version (min 7.0)
- Clear cache: Settings > Apps > Clear Cache

## APK Signatures & Release

### For Testing
Use Debug APK (generated automatically)

### For Production
1. Generate signing key:
   \`\`\`bash
   keytool -genkey -v -keystore release.keystore -keyalg RSA -keysize 2048 -validity 10000
   \`\`\`

2. Update build.gradle with key details

3. Build release APK:
   \`\`\`bash
   cd android
   ./gradlew assembleRelease
   \`\`\`

4. APK at: `android/app/build/outputs/apk/release/app-release.apk`

## Distribution

### Google Play Store
- Create account ($25)
- Upload APK
- Fill app details
- Wait for review

### Direct Distribution
- Host APK on web server
- Share download link
- Users download & install

## Support

For issues:
1. Check console logs: `adb logcat`
2. Review BUILD_INSTRUCTIONS.md
3. Contact development team

---
Last Updated: 2024
Version: 1.0.0
