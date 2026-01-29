import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Eye, EyeOff, Loader2, School } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
  schedules: Array<{
    id: string;
    className: string;
    dept: string;
    day: string;
    period?: number;
    startTime?: string;
    endTime?: string;
    room: string;
    section?: string;
    addedBy?: string;
  }>;
}

// Faculty Database: 5 faculty per department (25 total)
const FACULTY_DATABASE = [
  // CSE Department - 5 Faculty
  { id: 1, name: 'Dr. Rajesh Kumar', username: 'fac1cse', password: '123', dept: 'CSE' as const, email: 'rajesh@mz.edu', phone: '9876543210' },
  { id: 2, name: 'Prof. Aditya Mishra', username: 'fac2cse', password: '123', dept: 'CSE' as const, email: 'aditya@mz.edu', phone: '9876543211' },
  { id: 3, name: 'Dr. Neha Sharma', username: 'fac3cse', password: '123', dept: 'CSE' as const, email: 'neha@mz.edu', phone: '9876543212' },
  { id: 4, name: 'Prof. Arjun Singh', username: 'fac4cse', password: '123', dept: 'CSE' as const, email: 'arjun@mz.edu', phone: '9876543213' },
  { id: 5, name: 'Dr. Priya Gupta', username: 'fac5cse', password: '123', dept: 'CSE' as const, email: 'priya@mz.edu', phone: '9876543214' },
  
  // IT Department - 5 Faculty
  { id: 6, name: 'Prof. Anitha Sharma', username: 'fac1it', password: '123', dept: 'IT' as const, email: 'anitha@mz.edu', phone: '9876543215' },
  { id: 7, name: 'Dr. Karthik Dutta', username: 'fac2it', password: '123', dept: 'IT' as const, email: 'karthik@mz.edu', phone: '9876543216' },
  { id: 8, name: 'Prof. Shreya Nair', username: 'fac3it', password: '123', dept: 'IT' as const, email: 'shreya@mz.edu', phone: '9876543217' },
  { id: 9, name: 'Dr. Ravi Patel', username: 'fac4it', password: '123', dept: 'IT' as const, email: 'ravi@mz.edu', phone: '9876543218' },
  { id: 10, name: 'Prof. Meenu Singh', username: 'fac5it', password: '123', dept: 'IT' as const, email: 'meenu@mz.edu', phone: '9876543219' },
  
  // AI&DS Department - 5 Faculty
  { id: 11, name: 'Dr. Vikram Singh', username: 'fac1aids', password: '123', dept: 'AI&DS' as const, email: 'vikram@mz.edu', phone: '9876543220' },
  { id: 12, name: 'Prof. Nisha Kumar', username: 'fac2aids', password: '123', dept: 'AI&DS' as const, email: 'nisha@mz.edu', phone: '9876543221' },
  { id: 13, name: 'Dr. Sunil Reddy', username: 'fac3aids', password: '123', dept: 'AI&DS' as const, email: 'sunil@mz.edu', phone: '9876543222' },
  { id: 14, name: 'Prof. Deepa Varma', username: 'fac4aids', password: '123', dept: 'AI&DS' as const, email: 'deepa@mz.edu', phone: '9876543223' },
  { id: 15, name: 'Dr. Ashok Verma', username: 'fac5aids', password: '123', dept: 'AI&DS' as const, email: 'ashok@mz.edu', phone: '9876543224' },
  
  // MECH Department - 5 Faculty
  { id: 16, name: 'Prof. Meera Patel', username: 'fac1mech', password: '123', dept: 'MECH' as const, email: 'meera@mz.edu', phone: '9876543225' },
  { id: 17, name: 'Dr. Harish Kumar', username: 'fac2mech', password: '123', dept: 'MECH' as const, email: 'harish@mz.edu', phone: '9876543226' },
  { id: 18, name: 'Prof. Kavya Deshpande', username: 'fac3mech', password: '123', dept: 'MECH' as const, email: 'kavya@mz.edu', phone: '9876543227' },
  { id: 19, name: 'Dr. Prakash Rao', username: 'fac4mech', password: '123', dept: 'MECH' as const, email: 'prakash@mz.edu', phone: '9876543228' },
  { id: 20, name: 'Prof. Anjali Joshi', username: 'fac5mech', password: '123', dept: 'MECH' as const, email: 'anjali@mz.edu', phone: '9876543229' },
  
  // CIVIL Department - 5 Faculty
  { id: 21, name: 'Dr. Suresh Reddy', username: 'fac1civil', password: '123', dept: 'CIVIL' as const, email: 'suresh@mz.edu', phone: '9876543230' },
  { id: 22, name: 'Prof. Vijaya Kumar', username: 'fac2civil', password: '123', dept: 'CIVIL' as const, email: 'vijaya@mz.edu', phone: '9876543231' },
  { id: 23, name: 'Dr. Ramesh Sethi', username: 'fac3civil', password: '123', dept: 'CIVIL' as const, email: 'ramesh@mz.edu', phone: '9876543232' },
  { id: 24, name: 'Prof. Divya Saxena', username: 'fac4civil', password: '123', dept: 'CIVIL' as const, email: 'divya@mz.edu', phone: '9876543233' },
  { id: 25, name: 'Dr. Nagaraj Iyer', username: 'fac5civil', password: '123', dept: 'CIVIL' as const, email: 'nagaraj@mz.edu', phone: '9876543234' },
];

const Login: React.FC<LoginProps> = ({ onLogin, schedules = [] }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    setTimeout(() => {
      setLoading(false);
      
      if (password === '123') {
        const lowerUser = username.toLowerCase();
        let role: UserRole = 'student';
        let name = username;
        let dept: string | undefined = undefined;
        let regNo: string | undefined = undefined;

        // Faculty Access (fac1cse-fac5cse, fac1it-fac5it, etc.)
        if (lowerUser.match(/^fac\d(cse|it|aids|mech|civil)$/)) {
          const faculty = FACULTY_DATABASE.find(f => f.username === lowerUser);
          if (faculty) {
            role = 'faculty';
            name = faculty.name;
            dept = faculty.dept;
            
            // Find all departments where this faculty teaches
            const teachingDepts = new Set<string>();
            teachingDepts.add(faculty.dept); // Add home department
            schedules.forEach(schedule => {
              if (schedule.addedBy === faculty.name && schedule.dept) {
                teachingDepts.add(schedule.dept);
              }
            });
            
            // Pass visible departments to user object
            onLogin({ username, role, name, dept, regNo: undefined, visibleDepartments: Array.from(teachingDepts).sort() });
            return;
          } else {
            setError('Faculty ID not found.');
            return;
          }
        }
        // Admin Access
        else if (lowerUser.includes('admin') || lowerUser.includes('super')) {
          role = lowerUser.includes('super') ? 'super_admin' : 'admin';
          name = role === 'super_admin' ? 'Zion Super Admin' : 'Zion Administrator';
        } 
        // HOD / Faculty Dept Mappings
        else if (lowerUser.startsWith('hod')) {
          role = 'faculty';
          const deptMatch = lowerUser.match(/(cse|it|aids|mech|civil|eee|ece)/);
          
          if (deptMatch) {
            dept = deptMatch[0].toUpperCase();
            if (dept === 'AIDS') dept = 'AI&DS';
            name = `HOD - ${dept}`;
          } else {
            dept = 'CSE';
            name = 'Zion HOD';
          }
        }
        // Student Dept Mappings
        else if (lowerUser.startsWith('stu')) {
          role = 'student';
          const deptMatch = lowerUser.match(/(cse|it|aids|mech|civil|eee|ece)/);
          let studentYear = 1;
          let studentSection = 'A';
          
          // Parse year and section from username: stucsea1 = CSE, Section A, Year 1
          const yearMatch = lowerUser.match(/(\d)$/);
          if (yearMatch) {
            studentYear = parseInt(yearMatch[1], 10);
            if (studentYear < 1 || studentYear > 4) studentYear = 1;
          }
          
          const sectionMatch = lowerUser.match(/([a-b])/i);
          if (sectionMatch) {
            studentSection = sectionMatch[1].toUpperCase();
          }
          
          if (deptMatch) {
            dept = deptMatch[0].toUpperCase();
            if (dept === 'AIDS') dept = 'AI&DS';
            name = `Student - ${dept} ${studentSection}-${studentYear}`;
            regNo = `MZ${String(studentYear).padStart(2, '0')}${dept}1001`;
          } else {
            dept = 'CSE';
            name = username;
            regNo = `MZ21CSE1001`;
          }
          
          onLogin({ username, role, name, dept, regNo, year: studentYear, section: studentSection, visibleDepartments: dept ? [dept] : undefined });
          return;
        }

        onLogin({ username, role, name, dept, regNo, visibleDepartments: dept ? [dept] : undefined });
      } else {
        setError('Invalid credentials. (Hint: password is "123")');
      }
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#f0f2f5] px-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm border-t-4 border-blue-600">
        <div className="flex flex-col items-center mb-8">
            <img 
              src="https://www.facultyplus.com/wp-content/uploads/2024/03/Mount-Zion-Coll-of-Engg-Tech.png" 
              alt="Mount Zion College Logo" 
              className="w-24 h-24 object-contain mb-4 drop-shadow-lg"
            />
            <h1 className="text-2xl font-bold text-gray-800 text-center">Mountzion Connect</h1>
            <p className="text-xs text-gray-500 uppercase tracking-wider mt-1 text-center font-bold">College of Engineering & Technology</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1 ml-1">Zion ID / Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g., fac1cse, fac2it, stucsea1, stuitb2, hodit, admin"
              className="w-full px-5 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1 ml-1">Security Passkey</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-5 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg text-center font-medium">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 transition-all transform hover:scale-[1.02] flex items-center justify-center"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Secure Gateway Entry'}
          </button>
        </form>
        
        <div className="mt-8 text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">
              Pudukkottai, Tamil Nadu<br/>Mountzion College of Engineering and Technology
            </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
