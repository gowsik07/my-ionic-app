# Mount Zion Connect - Faculty System

**Password for all faculty: `123`**

## 25 Faculty Members (5 Per Department)

Naming Convention: `fac{1-5}{dept}`

### CSE Department
1. **fac1cse** - Dr. Rajesh Kumar
2. **fac2cse** - Prof. Aditya Mishra
3. **fac3cse** - Dr. Neha Sharma
4. **fac4cse** - Prof. Arjun Singh
5. **fac5cse** - Dr. Priya Gupta

### IT Department
1. **fac1it** - Prof. Anitha Sharma
2. **fac2it** - Dr. Karthik Dutta
3. **fac3it** - Prof. Shreya Nair
4. **fac4it** - Dr. Ravi Patel
5. **fac5it** - Prof. Meenu Singh

### AI&DS Department
1. **fac1aids** - Dr. Vikram Singh
2. **fac2aids** - Prof. Nisha Kumar
3. **fac3aids** - Dr. Sunil Reddy
4. **fac4aids** - Prof. Deepa Varma
5. **fac5aids** - Dr. Ashok Verma

### MECH Department
1. **fac1mech** - Prof. Meera Patel
2. **fac2mech** - Dr. Harish Kumar
3. **fac3mech** - Prof. Kavya Deshpande
4. **fac4mech** - Dr. Prakash Rao
5. **fac5mech** - Prof. Anjali Joshi

### CIVIL Department
1. **fac1civil** - Dr. Suresh Reddy
2. **fac2civil** - Prof. Vijaya Kumar
3. **fac3civil** - Dr. Ramesh Sethi
4. **fac4civil** - Prof. Divya Saxena
5. **fac5civil** - Dr. Nagaraj Iyer

---

## Key Features

### 1. Faculty Attendance Marking System
- Faculty can ONLY mark attendance for classes they personally scheduled
- Access available 15 minutes before class start until class end time
- System tracks:
  - **Submission time** vs scheduled time
  - **On-time submissions** (submitted at/before scheduled time)
  - **Late submissions** (submitted after scheduled time + minutes late)
  - Faculty name is automatically recorded

### 2. Faculty Analytics Dashboard (Admin Only)
**Accessible via: Mark Analytics > Faculty Analytics**

Shows comprehensive metrics:
- **Total Faculty & Classes**: Overall system statistics
- **On-Time vs Late Submissions**: Real-time tracking
- **Department-wise Punctuality**: Bar chart by department
- **Faculty Distribution**: Pie chart showing punctuality ranges
- **Faculty Details Table**: Individual performance metrics

#### Analytics Metrics Per Faculty:
- Total Classes Assigned
- Classes Attended (With Attendance Submitted)
- On-Time Submissions (Count)
- Late Submissions (Count)
- Punctuality % (On-Time / Total)
- Average Late Minutes (For late submissions)

#### Color-Coded Performance:
- 🟢 **95-100% On-Time**: Excellent punctuality
- 🔵 **85-94% On-Time**: Good punctuality
- 🟠 **75-84% On-Time**: Acceptable
- 🔴 **Below 75% On-Time**: Needs improvement

### 3. Schedule Management
- Faculty can ONLY mark attendance for their own scheduled classes
- Schedule changes require HOD approval (Future Feature)
- Classes are department-specific (CSE faculty → CSE classes only)

---

## How Faculty Attendance Tracking Works

**Example Scenario:**
- Dr. Rajesh Kumar (fac1cse) has "Data Structures" on Monday at 9:00 AM
- He logs in at 8:55 AM
- System allows him to access the attendance form (within 15 min window)
- He marks attendance at 9:10 AM (10 minutes after scheduled time)
- **Result**: Late Submission (10 minutes)

**Metrics Updated:**
- Late Submissions: +1
- Average Late Minutes: Updated
- Punctuality %: Recalculated

---

## Admin Access to Faculty Analytics

### Step-by-step:
1. Login as **admin** (password: 123)
2. Dashboard → Click "Faculty Analytics" tile
3. View comprehensive analytics:
   - Total faculty and classes
   - Department-wise performance
   - Individual faculty metrics
   - Punctuality trends

### What Admin Can See:
- Which faculty mark attendance on time
- Which faculty frequently mark late
- Department performance comparison
- Individual faculty attendance patterns
- Average delay times for late submissions
- Last activity timestamps

---

## Other Login Credentials

### Admin Access
- **admin** - Zion Administrator (Password: 123)
- **super** - Zion Super Admin (Password: 123)

### HOD Access
- **hodcse** - HOD CSE Department (Password: 123)
- **hodit** - HOD IT Department (Password: 123)
- **hodaids** - HOD AI&DS Department (Password: 123)
- **hodmech** - HOD MECH Department (Password: 123)
- **hodcivil** - HOD CIVIL Department (Password: 123)

### Student Access
- **stucse** - Student from CSE (Password: 123)
- **stuit** - Student from IT (Password: 123)
- **stuaids** - Student from AI&DS (Password: 123)
- **stumech** - Student from MECH (Password: 123)
- **stucivil** - Student from CIVIL (Password: 123)

---

## Testing the Complete System

### Test 1: Faculty Marks Attendance On-Time
1. Login as `fac1cse` (Dr. Rajesh Kumar)
2. Click "Mark Attendance"
3. Select "Data Structures" class
4. Mark students' attendance
5. Submit before or at 9:00 AM → **On-time ✓**
6. Check admin analytics → Punctuality increases

### Test 2: Faculty Marks Attendance Late
1. Login as `fac2it` (Dr. Karthik Dutta)
2. Click "Mark Attendance"
3. Select "Cloud Computing" class
4. Mark students' attendance
5. Submit after 2:00 PM (scheduled time) → **Late submission**
6. Check admin analytics → Shows late submission with minutes delayed

### Test 3: Admin Views Analytics
1. Login as **admin**
2. Dashboard → "Faculty Analytics"
3. See all faculty performance metrics
4. View department-wise comparison
5. Check individual faculty punctuality scores

---

## Key System Rules

✅ **Faculty Can:**
- Mark attendance only for their own scheduled classes
- Access attendance form 15 minutes before class
- Submit attendance until class end time
- View their own schedule

❌ **Faculty Cannot:**
- Mark attendance for other faculty's classes
- Mark attendance for other departments' classes
- Access attendance after class end time
- Modify schedule without HOD approval (future)

✅ **Admin Can:**
- View all faculty analytics
- See department-wise performance
- Track individual punctuality
- Monitor late submissions
- Access detailed metrics & trends

✅ **HOD Can:**
- Approve/reject schedule change requests (future)
- View their department's faculty analytics
- Monitor their department's performance


