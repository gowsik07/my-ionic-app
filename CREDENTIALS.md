# Mount Zion Connect - Complete Credentials & Setup Guide

## 🔐 Default Credentials

### Super Admin Account
- **Email:** admin@mountzion.edu
- **Password:** Admin@2024#Secure
- **Role:** super_admin
- **Access:** Full system access

### HOD Accounts

#### CSE Department HOD
- **Email:** hod.cse@mountzion.edu
- **Password:** HodCSE@2024#Secure
- **Role:** hod
- **Department:** CSE
- **Access:** CSE department data only

#### IT Department HOD
- **Email:** hod.it@mountzion.edu
- **Password:** HodIT@2024#Secure
- **Role:** hod
- **Department:** IT
- **Access:** IT department data only

#### AI&DS Department HOD
- **Email:** hod.aidas@mountzion.edu
- **Password:** HodAIDS@2024#Secure
- **Role:** hod
- **Department:** AI&DS
- **Access:** AI&DS department data only

### Faculty Accounts

#### CSE Faculty
1. **Dr. Rajesh Kumar**
   - Email: rajesh.kumar@mountzion.edu
   - Password: Faculty@2024#Secure
   - Department: CSE

2. **Prof. Neha Sharma**
   - Email: neha.sharma@mountzion.edu
   - Password: Faculty@2024#Secure
   - Department: CSE

#### IT Faculty
1. **Prof. Anitha Sharma**
   - Email: anitha.sharma@mountzion.edu
   - Password: Faculty@2024#Secure
   - Department: IT

2. **Dr. Karthik Dutta**
   - Email: karthik.dutta@mountzion.edu
   - Password: Faculty@2024#Secure
   - Department: IT

#### AI&DS Faculty
1. **Dr. Vikram Singh**
   - Email: vikram.singh@mountzion.edu
   - Password: Faculty@2024#Secure
   - Department: AI&DS

2. **Prof. Nisha Kumar**
   - Email: nisha.kumar@mountzion.edu
   - Password: Faculty@2024#Secure
   - Department: AI&DS

## 🗄️ Database Credentials

- **Host:** localhost
- **Port:** 3306
- **Database:** mountzion_connect
- **User:** mountzion_user
- **Password:** MountZion@2024#Secure

### MySQL Connection String
\`\`\`
mysql://mountzion_user:MountZion@2024#Secure@localhost:3306/mountzion_connect
\`\`\`

## 🔑 API Keys

- **JWT Secret:** MountZion_JWT_Secret_2024_$(random)
- **API Secret:** MountZion_API_Secret_2024_$(random)
- **JWT Expiry:** 7 days

## 📝 Student Test Data

### Sample Students

| Reg No | Name | Department | Year | Phone | Parent Phone |
|--------|------|-----------|------|-------|--------------|
| CSE001 | Aarav Patel | CSE | 1 | 9300000001 | 9400000001 |
| CSE002 | Bhavna Singh | CSE | 1 | 9300000002 | 9400000002 |
| CSE003 | Chitra Verma | CSE | 1 | 9300000003 | 9400000003 |
| IT001 | Aditya Kumar | IT | 1 | 9300000004 | 9400000004 |
| IT002 | Deepak Sharma | IT | 1 | 9300000005 | 9400000005 |
| AIDAS001 | Ekta Patel | AI&DS | 1 | 9300000006 | 9400000006 |

## 🚀 Initial Setup Steps

### Step 1: Database Setup
\`\`\`bash
mysql -u root -p < setup.sql
\`\`\`

### Step 2: Update Passwords (First Login)
1. Log in with default credentials
2. Go to Settings
3. Change password
4. Log out and log back in

### Step 3: Add Real Users
1. Admin adds faculty/HOD accounts
2. Assign departments
3. Set roles
4. Send credentials to users

## 🔒 Security Notes

⚠️ **IMPORTANT:** Change all default passwords immediately after first login

- Store passwords securely
- Use strong passwords (min 12 characters)
- Enable 2FA if available
- Regularly backup database
- Review audit logs monthly

## 📊 Features by Role

### Admin
- ✅ View all departments
- ✅ Create/Edit users
- ✅ View all analytics
- ✅ Export year-wise data
- ✅ System settings

### HOD
- ✅ View department data only
- ✅ Approve/Reject attendance changes
- ✅ View absentees & call parents
- ✅ Department analytics
- ✅ Export PDFs

### Faculty
- ✅ Add class schedule
- ✅ Mark attendance
- ✅ Download attendance PDFs
- ✅ View own analytics
- ✅ Call parents (absentees)

## 🆘 Troubleshooting

### Forgot Password
1. Contact admin
2. Admin resets password
3. Temporary password sent via email
4. Change password on first login

### Database Connection Error
Check .env.local:
- DB_HOST: localhost (or server IP)
- DB_USER: mountzion_user
- DB_PASSWORD: MountZion@2024#Secure
- DB_NAME: mountzion_connect

### Login Not Working
1. Verify email/phone in database
2. Check password (case-sensitive)
3. Verify account is active
4. Check login logs for errors

## 📞 Support Contact

For issues or password resets:
- Admin Email: admin@mountzion.edu
- Support Phone: 9000000000
- Technical Support: dev-team@mountzion.edu

---
**Last Updated:** 2024
**Version:** 1.0.0
**Status:** Production Ready ✅
