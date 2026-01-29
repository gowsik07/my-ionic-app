<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Mount Zion Connect 🎓

**Real-time Attendance Management & Analytics System**

[![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)]()
[![Version](https://img.shields.io/badge/Version-1.0.0-blue)]()
[![License](https://img.shields.io/badge/License-Proprietary-red)]()

## 📋 Features

### Faculty Dashboard
- ✅ Real-time attendance marking
- ✅ Automatic PDF generation
- ✅ Class schedule management
- ✅ Performance analytics
- ✅ Direct parent calling

### HOD Dashboard
- ✅ Department-wise analytics
- ✅ Absentee tracking with phone numbers
- ✅ Approval/Rejection of schedule changes
- ✅ PDF export & printing
- ✅ Real-time attendance data

### Admin Dashboard
- ✅ System-wide analytics
- ✅ User management
- ✅ Year-wise analytics (1st-4th year)
- ✅ Audit logs
- ✅ Data export

### Mobile Support
- ✅ Android APK download
- ✅ PWA installation
- ✅ Responsive design
- ✅ Offline functionality

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- MySQL 5.7+
- 4GB RAM
- Modern browser

### Installation

\`\`\`bash
# Clone project
git clone <repo-url>
cd mountzion-connect

# Install dependencies
npm install

# Setup database
mysql -u root -p < setup.sql

# Configure environment
cp .env.example .env.local
# Edit .env.local with your database credentials

# Start development
npm run dev

# Open http://localhost:3000
\`\`\`

### Default Credentials

**Admin:**
- Email: admin@mountzion.edu
- Password: Admin@2024#Secure

**HOD CSE:**
- Email: hod.cse@mountzion.edu
- Password: HodCSE@2024#Secure

**Faculty:**
- Email: rajesh.kumar@mountzion.edu
- Password: Faculty@2024#Secure

See [CREDENTIALS.md](./CREDENTIALS.md) for complete list.

## 📱 Build Android APK

\`\`\`bash
# Build
npm run build
npm run export

# Add Android platform
npx cap add android

# Sync files
npx cap sync android

# Build APK
cd android
./gradlew assembleDebug

# Install
adb install app/build/outputs/apk/debug/app-debug.apk
\`\`\`

## 🗄️ Database

### Setup
\`\`\`bash
mysql -u root -p < setup.sql
\`\`\`

### Connection
- Host: localhost
- Port: 3306
- Database: mountzion_connect
- User: mountzion_user
- Password: MountZion@2024#Secure

## 📊 Project Structure

\`\`\`
mountzion-connect/
├── components/          # React components
│   ├── ScheduleManager.tsx
│   ├── FacultyAttendancePanel.tsx
│   ├── HODAnalyticsPage.tsx
│   ├── YearAnalyticsPage.tsx
│   └── AbsenteeAnalyticsPage.tsx
├── pages/              # Next.js routes
│   ├── api/            # API endpoints
│   ├── _app.tsx
│   └── index.tsx
├── types/              # TypeScript types
├── styles/             # CSS files
├── public/             # Static files
├── setup.sql           # Database schema
├── .env.local          # Environment variables
└── package.json        # Dependencies
\`\`\`

## 🔑 Key Credentials

### Database
- User: `mountzion_user`
- Password: `MountZion@2024#Secure`

### JWT Token
- Secret: `MountZion_JWT_Secret_2024`
- Expiry: 7 days

### Admin Account
- Email: `admin@mountzion.edu`
- Password: `Admin@2024#Secure`

⚠️ **Change all passwords after first login!**

## 📖 Documentation

- [Installation Guide](./INSTALLATION.md)
- [Credentials](./CREDENTIALS.md)
- [Build Instructions](./BUILD_INSTRUCTIONS.md)
- [Android Setup](./ANDROID_INSTALLATION.md)
- [Troubleshooting](./TROUBLESHOOTING.md)

## 🛠️ Tech Stack

- **Frontend:** React 18, Next.js 14, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, MySQL
- **Mobile:** Capacitor, Android SDK
- **PDF:** jsPDF
- **Auth:** JWT, bcryptjs

## 📞 Support

- **Admin Contact:** admin@mountzion.edu
- **Technical Support:** dev-team@mountzion.edu
- **Emergency:** 9000000000

## 📄 License

Proprietary - Mount Zion Educational Institute

## ✅ Checklist Before Use

- [ ] Database set up
- [ ] Environment variables configured
- [ ] All credentials updated
- [ ] Node modules installed
- [ ] Application starts
- [ ] Login successful
- [ ] Default data loaded

## 🔒 Security

- All passwords hashed with bcryptjs
- JWT token-based authentication
- SQL injection prevention
- CORS enabled
- Audit logs maintained
- Never delete policy

## 📈 Performance

- Real-time data updates
- Optimized database queries
- Responsive UI
- Mobile-first design
- Fast PDF generation

## 🎯 Future Updates

- [ ] SMS notifications
- [ ] Email integrations
- [ ] Advanced reporting
- [ ] Mobile app store distribution
- [ ] Cloud backup

---

**Version:** 1.0.0  
**Status:** ✅ Production Ready  
**Last Updated:** 2024  
**Developed by:** Mount Zion Connect Team
