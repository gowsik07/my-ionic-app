# Mount Zion Connect - Complete Installation Guide

## Prerequisites Checklist

- [ ] Node.js 16+ installed
- [ ] npm 8+ installed
- [ ] MySQL 5.7+ installed and running
- [ ] Git installed
- [ ] 4GB RAM minimum
- [ ] 500MB free disk space

## Step 1: Install Node.js & npm

### Windows
1. Download: https://nodejs.org/
2. Run installer
3. Accept defaults
4. Verify: `node --version` & `npm --version`

### Mac
\`\`\`bash
brew install node
\`\`\`

### Linux
\`\`\`bash
sudo apt update
sudo apt install nodejs npm
\`\`\`

## Step 2: Install MySQL

### Windows
1. Download: https://dev.mysql.com/downloads/mysql/
2. Run installer
3. Configure as service
4. Set root password
5. Verify: `mysql --version`

### Mac
\`\`\`bash
brew install mysql
brew services start mysql
mysql -u root -p < setup.sql
\`\`\`

### Linux
\`\`\`bash
sudo apt install mysql-server
sudo mysql -u root < setup.sql
\`\`\`

## Step 3: Clone & Setup Project

\`\`\`bash
# Clone repository
git clone <repository-url>
cd mountzion-connect

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Update .env.local with your database credentials
\`\`\`

## Step 4: Database Setup

\`\`\`bash
# Run setup script
mysql -u root -p < setup.sql

# Verify database
mysql -u mountzion_user -p mountzion_connect -e "SHOW TABLES;"
\`\`\`

## Step 5: Start Application

### Development Mode
\`\`\`bash
npm run dev
# Open: http://localhost:3000
\`\`\`

### Production Mode
\`\`\`bash
npm run build
npm start
\`\`\`

## Step 6: First Login

1. Open http://localhost:3000
2. Login with admin credentials:
   - Email: admin@mountzion.edu
   - Password: Admin@2024#Secure
3. Change password in settings
4. Add faculty/HOD accounts

## Step 7: Android Build (Optional)

\`\`\`bash
# Install dependencies
npm install -g @capacitor/cli

# Add Android
npx cap add android

# Build APK
npm run build:android

# Install on phone
adb install android/app/build/outputs/apk/debug/app-debug.apk
\`\`\`

## Directory Structure

\`\`\`
mountzion-connect/
├── components/          # React components
├── pages/              # Next.js pages
├── public/             # Static assets
├── styles/             # CSS files
├── types/              # TypeScript definitions
├── android/            # Android files (optional)
├── ios/                # iOS files (optional)
├── .env.local          # Environment variables
├── setup.sql           # Database schema
└── package.json        # Dependencies
\`\`\`

## Troubleshooting

### Port 3000 Already in Use
\`\`\`bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3000
kill -9 <PID>
\`\`\`

### MySQL Connection Error
\`\`\`bash
# Check MySQL is running
mysql -u root -p

# Update .env.local credentials
# Verify user exists:
mysql -u mountzion_user -p -e "SELECT USER();"
\`\`\`

### Dependencies Not Installing
\`\`\`bash
# Clear npm cache
npm cache clean --force

# Remove node_modules
rm -rf node_modules
rm package-lock.json

# Reinstall
npm install
\`\`\`

## Verification Checklist

- [ ] Node.js running: `node --version`
- [ ] npm working: `npm --version`
- [ ] MySQL running: `mysql -u root -p`
- [ ] Database created: `SHOW DATABASES;`
- [ ] Tables created: `USE mountzion_connect; SHOW TABLES;`
- [ ] App starts: `npm run dev`
- [ ] Login works: http://localhost:3000
- [ ] Admin account accessible
- [ ] Database connection verified

## Next Steps

1. Change all default passwords
2. Add your faculty/HOD accounts
3. Import student data
4. Create class schedules
5. Start marking attendance
6. Monitor analytics

## Support

- Documentation: See README.md
- Issues: Check TROUBLESHOOTING.md
- Credentials: See CREDENTIALS.md
- API Docs: See API_DOCUMENTATION.md

---
**Version:** 1.0.0
**Last Updated:** 2024
**Status:** ✅ Production Ready
