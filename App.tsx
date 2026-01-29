import React, { useState, useEffect } from 'react';
import { User, Note, AcademicDoc, AppNotification, AppEvent, Student, AttendanceStatus, ClassAttendanceRecord, DeptAccessRequest } from './types';
import Login from './components/Login';
import Navbar from './components/Navbar';
import Calculator from './components/Calculator';
import Notes from './components/Notes';
import NotificationCenter from './components/NotificationCenter';
import AttendanceDashboard from './components/AttendanceDashboard';
import RealtimeAttendanceDashboard from './components/RealtimeAttendanceDashboard';
import TimetableManager from './components/TimetableManager';
import ScheduleManager from './components/ScheduleManager';
import EventsManager from './components/EventsManager';
import LeaveManager from './components/LeaveManager';
import FacultyAttendancePanel from './components/FacultyAttendancePanel';
import FacultyAnalyticsPage from './components/FacultyAnalyticsPage';
import HODAnalyticsPage from './components/HODAnalyticsPage';
import YearAnalyticsPage from './components/YearAnalyticsPage';
import AccessRequestsPage from './components/AccessRequestsPage';
import AbsenteeAnalyticsPage from './components/AbsenteeAnalyticsPage';
import { 
  Calendar, UserCheck, Trophy, Info, Phone, Clock, 
  Calculator as CalcIcon, BookOpen, ChevronRight, 
  ArrowRight, ShieldCheck, FileQuestion, LayoutDashboard, 
  TrendingUp, Users, FileText, Bell, GraduationCap,
  X, CheckCircle, MapPin, Award, Sparkles, Zap,
  FileBadge, BarChart3, AlertCircle, Activity
} from 'lucide-react';
import { generateAboutContent } from './services/geminiService';

// --- INITIAL MOCK DATA ---
const INITIAL_NOTES: Note[] = [
  { 
    id: '1', title: 'Unit 1: Linked Lists', subjectCode: 'CS301', subjectName: 'Data Structures',
    department: 'CSE', year: 2, semester: 3, unit: 1, author: 'Dr. Arun Kumar', 
    date: '2024-03-10', status: 'approved', content: 'Detailed discussion on Singly, Doubly and Circular linked lists.', 
    downloadCount: 0, downloadedBy: [], downloadRecords: [], version: 1, fileName: 'Unit1_DS_Notes.pdf', fileUrl: '#' 
  }
];

const INITIAL_DOCS: AcademicDoc[] = [
  { 
    id: 't1', title: 'CSE - Odd Semester Timetable 2024', type: 'academic', subType: 'None', 
    dept: 'CSE', uploadedBy: 'HOD CSE', date: '2024-06-01', status: 'approved', fileUrl: '#', viewCount: 245 
  }
];

const INITIAL_EVENTS: AppEvent[] = [
  {
    id: 'e1',
    title: 'ZION FEST 2025',
    description: 'The annual cultural extravaganza of Mountzion. Experience talent, tradition, and technology.',
    date: '2025-10-15',
    time: '09:00 AM',
    venue: 'Zion Auditorium',
    organizer: 'Student Affairs',
    posterUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1200',
    status: 'approved',
    viewCount: 1240,
    interestedCount: 560,
    likesCount: 124,
    department: 'Common'
  }
];

const DEPARTMENTS = ['CSE', 'IT', 'AI&DS', 'MECH', 'CIVIL', 'EEE', 'ECE'] as const;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const generateStudents = (): Student[] => {
  const students: Student[] = [];
  const departments = ['CSE', 'IT', 'AI&DS', 'MECH', 'CIVIL', 'EEE', 'ECE'] as const;
  const years = [1, 2, 3, 4];
  const sections = ['A', 'B']; // CSE has 2 sections, others can have too
  const firstNames = ['Aman', 'Bhavna', 'Charan', 'Divya', 'Eshan', 'Fiona', 'Gaurav', 'Harshini', 'Ishan', 'Jaya'];
  const lastNames = ['Kumar', 'Singh', 'Patel', 'Sharma', 'Gupta', 'Nair', 'Iyer', 'Verma', 'Rao', 'Joshi'];

  let studentCounter = 1;

  departments.forEach(dept => {
    years.forEach(year => {
      // CSE has 2 sections (A, B), others have 1 (A)
      const deptSections = dept === 'CSE' ? sections : ['A'];
      
      deptSections.forEach(section => {
        // 15 students per year per section
        for (let i = 0; i < 15; i++) {
          const firstName = firstNames[i % firstNames.length];
          const lastName = lastNames[Math.floor(i / firstNames.length)];
          const initialWeekly: Record<string, AttendanceStatus[]> = {};
          
          ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(day => {
            initialWeekly[day] = Array(8).fill(undefined);
          });

          const regNo = `MZ${String(year).padStart(2, '0')}${dept}${String(studentCounter).padStart(4, '0')}`;
          
          students.push({
            id: regNo,
            name: `${firstName} ${lastName}`,
            regNo: regNo,
            dept: dept,
            year: year,
            section: section,
            roomNo: `${dept}-${year}-${section}-${i + 1}`,
            contact: `+919${String(Math.floor(Math.random() * 1000000000)).padStart(9, '0')}`,
            attendance: initialWeekly['Mon'],
            weeklyAttendance: initialWeekly,
            attendancePercentage: Math.floor(Math.random() * 100),
            riskLevel: Math.random() > 0.8 ? 'Critical' : Math.random() > 0.6 ? 'Warning' : 'Normal',
            continuousLateCount: 0
          });
          
          studentCounter++;
        }
      });
    });
  });

  return students;
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState<string | null>(null);
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [docs, setDocs] = useState<AcademicDoc[]>(INITIAL_DOCS);
  const [events, setEvents] = useState<AppEvent[]>(INITIAL_EVENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<ClassAttendanceRecord[]>([]);
  const [accessRequests, setAccessRequests] = useState<DeptAccessRequest[]>([]);
  const [schedules, setSchedules] = useState<Array<{
    id: string;
    className: string;
    dept: string;
    day: string;
    period?: number;
    startTime?: string;
    endTime?: string;
    room: string;
    section?: string;
    notificationSent?: boolean;
    addedBy?: string;
    status?: 'active' | 'pending_change' | 'rejected';
    isOriginal?: boolean;
  }>>([
    // CSE Department Classes
    { id: '1', className: 'Data Structures', dept: 'CSE', day: 'Monday', period: 1, startTime: '09:00', endTime: '09:45', room: 'A101', section: 'A', notificationSent: false, addedBy: 'Dr. Rajesh Kumar', status: 'active', isOriginal: true },
    { id: '2', className: 'Database Systems', dept: 'CSE', day: 'Wednesday', period: 4, startTime: '11:15', endTime: '12:00', room: 'A102', section: 'A', notificationSent: false, addedBy: 'Prof. Aditya Mishra', status: 'active', isOriginal: true },
    { id: '3', className: 'Algorithms', dept: 'CSE', day: 'Friday', period: 2, startTime: '09:45', endTime: '10:30', room: 'A103', section: 'A', notificationSent: false, addedBy: 'Dr. Neha Sharma', status: 'active', isOriginal: true },
    { id: '4', className: 'Operating Systems', dept: 'CSE', day: 'Tuesday', period: 3, startTime: '10:30', endTime: '11:15', room: 'A104', section: 'B', notificationSent: false, addedBy: 'Prof. Arjun Singh', status: 'active', isOriginal: true },
    { id: '5', className: 'Computer Networks', dept: 'CSE', day: 'Thursday', period: 5, startTime: '01:00', endTime: '01:45', room: 'A105', section: 'A', notificationSent: false, addedBy: 'Dr. Priya Gupta', status: 'active', isOriginal: true },
    
    // IT Department Classes
    { id: '6', className: 'Web Development', dept: 'IT', day: 'Monday', period: 2, startTime: '09:45', endTime: '10:30', room: 'B201', section: 'A', notificationSent: false, addedBy: 'Prof. Anitha Sharma', status: 'active', isOriginal: true },
    { id: '7', className: 'Cloud Computing', dept: 'IT', day: 'Tuesday', period: 4, startTime: '11:15', endTime: '12:00', room: 'B202', section: 'A', notificationSent: false, addedBy: 'Dr. Karthik Dutta', status: 'active', isOriginal: true },
    { id: '8', className: 'Cybersecurity', dept: 'IT', day: 'Wednesday', period: 1, startTime: '09:00', endTime: '09:45', room: 'B203', section: 'A', notificationSent: false, addedBy: 'Prof. Shreya Nair', status: 'active', isOriginal: true },
    { id: '9', className: 'Mobile Apps', dept: 'IT', day: 'Thursday', period: 3, startTime: '10:30', endTime: '11:15', room: 'B204', section: 'A', notificationSent: false, addedBy: 'Dr. Priya Gupta', status: 'active', isOriginal: true },
    { id: '10', className: 'DevOps', dept: 'IT', day: 'Friday', period: 5, startTime: '01:00', endTime: '01:45', room: 'B205', section: 'A', notificationSent: false, addedBy: 'Prof. Meenu Singh', status: 'active', isOriginal: true },
    
    // AI&DS Department Classes
    { id: '11', className: 'AI Fundamentals', dept: 'AI&DS', day: 'Monday', period: 4, startTime: '11:15', endTime: '12:00', room: 'C101', section: 'A', notificationSent: false, addedBy: 'Dr. Vikram Singh', status: 'active', isOriginal: true },
    { id: '12', className: 'Machine Learning', dept: 'AI&DS', day: 'Tuesday', period: 1, startTime: '09:00', endTime: '09:45', room: 'C102', section: 'A', notificationSent: false, addedBy: 'Prof. Nisha Kumar', status: 'active', isOriginal: true },
    { id: '13', className: 'Deep Learning', dept: 'AI&DS', day: 'Wednesday', period: 3, startTime: '10:30', endTime: '11:15', room: 'C103', section: 'A', notificationSent: false, addedBy: 'Dr. Sunil Reddy', status: 'active', isOriginal: true },
    { id: '14', className: 'NLP Basics', dept: 'AI&DS', day: 'Thursday', period: 4, startTime: '11:15', endTime: '12:00', room: 'C104', section: 'A', notificationSent: false, addedBy: 'Prof. Aditya Mishra', status: 'active', isOriginal: true },
    { id: '15', className: 'Data Mining', dept: 'AI&DS', day: 'Friday', period: 2, startTime: '09:45', endTime: '10:30', room: 'C105', section: 'A', notificationSent: false, addedBy: 'Dr. Ashok Verma', status: 'active', isOriginal: true },
    
    // MECH Department Classes
    { id: '16', className: 'Thermodynamics', dept: 'MECH', day: 'Monday', period: 3, startTime: '10:30', endTime: '11:15', room: 'D101', section: 'A', notificationSent: false, addedBy: 'Prof. Meera Patel', status: 'active', isOriginal: true },
    { id: '17', className: 'Fluid Mechanics', dept: 'MECH', day: 'Tuesday', period: 5, startTime: '01:00', endTime: '01:45', room: 'D102', section: 'A', notificationSent: false, addedBy: 'Dr. Harish Kumar', status: 'active', isOriginal: true },
    { id: '18', className: 'CAD & Modeling', dept: 'MECH', day: 'Wednesday', period: 6, startTime: '01:45', endTime: '02:30', room: 'D103', section: 'A', notificationSent: false, addedBy: 'Prof. Kavya Deshpande', status: 'active', isOriginal: true },
    { id: '19', className: 'Machine Design', dept: 'MECH', day: 'Thursday', period: 2, startTime: '09:45', endTime: '10:30', room: 'D104', section: 'A', notificationSent: false, addedBy: 'Dr. Rajesh Kumar', status: 'active', isOriginal: true },
    { id: '20', className: 'Heat Transfer', dept: 'MECH', day: 'Friday', period: 4, startTime: '11:15', endTime: '12:00', room: 'D105', section: 'A', notificationSent: false, addedBy: 'Prof. Anjali Joshi', status: 'active', isOriginal: true },
    
    // CIVIL Department Classes
    { id: '21', className: 'Structural Analysis', dept: 'CIVIL', day: 'Monday', period: 5, startTime: '01:00', endTime: '01:45', room: 'E101', section: 'A', notificationSent: false, addedBy: 'Dr. Suresh Reddy', status: 'active', isOriginal: true },
    { id: '22', className: 'Concrete Technology', dept: 'CIVIL', day: 'Tuesday', period: 2, startTime: '09:45', endTime: '10:30', room: 'E102', section: 'A', notificationSent: false, addedBy: 'Prof. Vijaya Kumar', status: 'active', isOriginal: true },
    { id: '23', className: 'Geotechnics', dept: 'CIVIL', day: 'Wednesday', period: 5, startTime: '01:00', endTime: '01:45', room: 'E103', section: 'A', notificationSent: false, addedBy: 'Dr. Ramesh Sethi', status: 'active', isOriginal: true },
    { id: '24', className: 'Water Resources', dept: 'CIVIL', day: 'Thursday', period: 7, startTime: '02:30', endTime: '03:15', room: 'E104', section: 'A', notificationSent: false, addedBy: 'Prof. Karthik Dutta', status: 'active', isOriginal: true },
    { id: '25', className: 'Transportation', dept: 'CIVIL', day: 'Friday', period: 3, startTime: '10:30', endTime: '11:15', room: 'E105', section: 'A', notificationSent: false, addedBy: 'Dr. Nagaraj Iyer', status: 'active', isOriginal: true },
  ]);
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const stored = localStorage.getItem('mz_students_v1');
      return stored ? JSON.parse(stored) as Student[] : generateStudents();
    } catch (e) {
      return generateStudents();
    }
  });

  useEffect(() => {
    try { localStorage.setItem('mz_students_v1', JSON.stringify(students)); } catch (e) { /* ignore */ }
  }, [students]);
  const [aboutText, setAboutText] = useState<string>('');
  const [showAboutModal, setShowAboutModal] = useState(false);

  useEffect(() => {
    if (showAboutModal && !aboutText) {
      setAboutText("Loading institutional briefing...");
      generateAboutContent().then(setAboutText);
    }
  }, [showAboutModal, aboutText]);

  useEffect(() => {
    if (currentUser) {
      // Log login
      fetch('/api/auth/login-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id || 1,
          action: 'LOGIN',
          ipAddress: 'local',
          deviceInfo: navigator.userAgent
        })
      }).catch(e => console.error('Login log error:', e));
    }
  }, [currentUser]);

  const handleLogout = () => {
    if (currentUser) {
      fetch('/api/auth/login-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id || 1,
          action: 'LOGOUT'
        })
      }).catch(e => console.error('Logout log error:', e));
    }
    
    setCurrentUser(null);
    setActiveTab('dashboard');
    setSelectedClassForAttendance(null);
  };

  const handleMarkAttendanceClick = (classId: string) => {
    console.log('🎯 handleMarkAttendanceClick called with classId:', classId);
    console.log('📝 Setting selectedClassForAttendance to:', classId);
    setSelectedClassForAttendance(classId);
    console.log('📱 Switching tab to faculty-attendance');
    setActiveTab('faculty-attendance');
    console.log('✅ handleMarkAttendanceClick completed');
  };

  const handleSubmitAttendance = (record: ClassAttendanceRecord) => {
    console.log('🎯 handleSubmitAttendance in App.tsx called');
    console.log('📋 Record details:', record);
    setAttendanceRecords(prev => {
      const updated = [record, ...prev];
      console.log('💾 Updated attendanceRecords state. Total records:', updated.length);
      return updated;
    });
    addNotification({
      type: 'approval',
      message: `Attendance submitted for ${record.className} by ${record.facultyName}`,
      docType: 'attendance'
    });
  };

  const handleRequestDeptAccess = (facultyName: string, facultyId: string, homeDept: string, requestedDept: string, reason: string = '') => {
    const newRequest: DeptAccessRequest = {
      id: Date.now().toString(),
      facultyName,
      facultyId,
      requestedDept,
      homeDept,
      reason: reason || `Request to access ${requestedDept} department classes`,
      status: 'pending',
      requestedAt: new Date().toLocaleString()
    };
    
    setAccessRequests(prev => [newRequest, ...prev]);
    addNotification({
      type: 'upload',
      message: `${facultyName} requested access to ${requestedDept} department. Awaiting HOD approval.`,
      docType: 'note'
    });
  };

  const handleApproveAccessRequest = (requestId: string, hodName: string) => {
    setAccessRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { ...req, status: 'approved', respondedAt: new Date().toLocaleString(), respondedBy: hodName }
        : req
    ));
    
    const request = accessRequests.find(r => r.id === requestId);
    if (request) {
      addNotification({
        type: 'approval',
        message: `HOD approved ${request.facultyName}'s access to ${request.requestedDept} department`,
        docType: 'note'
      });
    }
  };

  const handleRejectAccessRequest = (requestId: string, hodName: string, rejectionReason: string = '') => {
    setAccessRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { 
            ...req, 
            status: 'rejected', 
            respondedAt: new Date().toLocaleString(), 
            respondedBy: hodName,
            rejectionReason: rejectionReason || 'Request denied'
          }
        : req
    ));
    
    const request = accessRequests.find(r => r.id === requestId);
    if (request) {
      addNotification({
        type: 'rejection',
        message: `HOD rejected ${request.facultyName}'s access request to ${request.requestedDept} department`,
        docType: 'note'
      });
    }
  };

  const addNotification = (notif: Omit<AppNotification, 'id' | 'time' | 'isRead'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: Date.now().toString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotifsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const dashboardItems = [
    { id: 'notifications', label: 'Notifications', icon: <Bell />, image: 'https://images.unsplash.com/photo-1460925895917-aeb19be489c7?auto=format&fit=crop&q=80&w=800', description: 'All alerts & updates in one place' },
    { id: 'realtime-analytics', label: 'Smart Attendance', icon: <Activity />, image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800', description: 'Real-time attendance intelligence system' },
    { id: 'faculty-schedule', label: 'My Schedule', icon: <Calendar />, image: 'https://images.unsplash.com/photo-1506784365847-bbad939e9335?auto=format&fit=crop&q=80&w=800', description: 'Manage your class timetable' },
    { id: 'faculty-attendance', label: 'Mark Attendance', icon: <UserCheck />, image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800', description: 'Submit class attendance records' },
    { id: 'absentee-analytics', label: 'Absentee Analytics', icon: <AlertCircle />, image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800', description: 'Track absentees and call parents' },
    { id: 'hod-analytics', label: 'Department Analytics', icon: <TrendingUp />, image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800', description: 'Real-time analytics for your department' },
    { id: 'faculty-analytics', label: 'Faculty Analytics', icon: <TrendingUp />, image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800', description: 'All faculty punctuality & performance' },
    { id: 'year-analytics', label: 'Year Analytics', icon: <BarChart3 />, image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800', description: 'Student performance by year & department' },
    { id: 'access-requests', label: 'Access Requests', icon: <ShieldCheck />, image: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&q=80&w=800', description: 'Manage faculty department access' },
    { id: 'attendance', label: 'Attendance Dashboard', icon: <BarChart3 />, image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800', description: 'Real-time attendance tracking' },
    { id: 'notes', label: 'Notes', icon: <BookOpen />, image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=800', description: 'Course materials & repository' },
    { id: 'events', label: 'Events', icon: <Calendar />, image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=800', description: 'Campus fests & student life' },
    { id: 'timetable', label: 'Time Table', icon: <Clock />, image: 'https://images.unsplash.com/photo-1435527173128-983b87df01f4?auto=format&fit=crop&q=80&w=800', description: 'Class schedules & examinations' },
    { id: 'calculator', label: 'Calculator', icon: <CalcIcon />, image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800', description: 'GPA / SGPA / CGPA analysis' },
    { id: 'leave', label: 'Leave Registry', icon: <FileBadge />, image: 'https://images.unsplash.com/photo-1506784365847-bbad939e9335?auto=format&fit=crop&q=80&w=800', description: 'Absence request & governance' },
  ];

  const renderDashboard = () => {
    const isRegularFaculty = currentUser?.role === 'faculty' && !currentUser?.name.toLowerCase().includes('hod');
    const isHOD = currentUser?.role === 'faculty' && currentUser?.name.toLowerCase().includes('hod');
    const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
    
    const filteredItems = dashboardItems.filter(item => {
      // Faculty Schedule - only for faculty
      if (item.id === 'faculty-schedule' && currentUser?.role !== 'faculty') return false;
      
      // Mark Attendance - for faculty and HOD (HOD marks for their own classes)
      if (item.id === 'faculty-attendance' && currentUser?.role !== 'faculty') return false;
      
      // HOD Analytics - only for HOD (shows their dept data)
      if (item.id === 'hod-analytics' && !isHOD) return false;
      
      // Year Analytics - only admin
      if (item.id === 'year-analytics' && !isAdmin) return false;
      
      // Faculty Analytics - only admin (hidden from others including HOD)
      if (item.id === 'faculty-analytics' && !isAdmin) return false;
      
      // Access Requests - only admin and HOD
      if (item.id === 'access-requests' && !isAdmin && !isHOD) return false;
      
      // Absentee Analytics - HOD ONLY (not admin)
      if (item.id === 'absentee-analytics' && !isHOD) return false;
      
      return true;
    });

    return (
      <div className="space-y-16 animate-in fade-in duration-700">
        <div className="relative rounded-[4.5rem] overflow-hidden bg-gray-950 shadow-2xl h-[520px]">
          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-[20s] hover:scale-105" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1541339907198-e08759df9a73?auto=format&fit=crop&q=80&w=2000")' }}></div>
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-900/40 to-transparent"></div>
          <div className="p-16 md:p-24 relative z-10 flex flex-col justify-end h-full">
            <div className="flex flex-col md:flex-row justify-between items-end gap-10">
                <div className="space-y-6">
                  <div className="inline-flex items-center gap-4 px-6 py-3 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-3xl shadow-2xl mb-4">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-xs">MZCET</div>
                      <span className="text-[11px] font-black uppercase tracking-[0.4em] text-blue-100">Mountzion Connect Hub</span>
                  </div>
                  <h2 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-none uppercase">Mount<span className="text-blue-500 italic">zion</span></h2>
                  <p className="text-xl text-blue-100/60 font-medium tracking-wide flex items-center gap-4"><MapPin size={22} className="text-blue-500" /> Pudukkottai • Excellence in Engineering</p>
                </div>
                <div className="hidden lg:flex items-center gap-8 p-10 bg-white/5 backdrop-blur-3xl rounded-[3.5rem] border border-white/10 shadow-2xl">
                  <div className="w-20 h-20 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-[2rem] flex items-center justify-center border border-white/20 shadow-xl"><GraduationCap className="text-white w-10 h-10" /></div>
                  <div className="text-left">
                      <p className="text-[10px] uppercase font-black text-blue-400 tracking-[0.5em] mb-3">Institutional Access</p>
                      <h4 className="text-2xl font-black text-white leading-none tracking-tight uppercase">{currentUser?.name}</h4>
                  </div>
                </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {filteredItems.map((item) => (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className="group relative h-[360px] rounded-[4.5rem] overflow-hidden shadow-sm border border-gray-100 transition-all duration-500 hover:shadow-2xl hover:-translate-y-3 active:scale-95 text-left">
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110" style={{ backgroundImage: `url("${item.image}")` }}></div>
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/30 to-transparent group-hover:from-blue-950/90 transition-all duration-500"></div>
                <div className="relative z-10 p-12 h-full flex flex-col justify-end">
                  <div className="flex justify-between items-end">
                    <div className="space-y-4">
                        <div className="w-16 h-16 rounded-[1.8rem] bg-white/10 backdrop-blur-2xl border border-white/20 flex items-center justify-center mb-8 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 text-white">
                          {React.cloneElement(item.icon as React.ReactElement<any>, { size: 28 })}
                        </div>
                        <span className="font-black text-white text-3xl block mb-2 tracking-tighter uppercase leading-none">{item.label}</span>
                        <p className="text-[10px] text-white/50 font-black uppercase tracking-[0.3em] group-hover:text-white/80 transition-colors">{item.description}</p>
                    </div>
                    <div className="w-14 h-14 rounded-full bg-white text-blue-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform translate-x-8 group-hover:translate-x-0 shadow-2xl"><ArrowRight size={24} strokeWidth={3} /></div>
                  </div>
                </div>
              </button>
          ))}
        </div>
      </div>
    );
  };

  if (!currentUser) return <Login onLogin={setCurrentUser} schedules={schedules} />;

  return (
    <div className="min-h-screen bg-[#f8f9fc] flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      <Navbar user={currentUser} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} onOpenAbout={() => setShowAboutModal(true)} onOpenContact={() => {}} notifications={notifications} onMarkRead={markNotifsRead} />
      <main className="flex-1 container mx-auto px-6 py-16 max-w-7xl">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'notifications' && <NotificationCenter notifications={notifications} onMarkRead={markNotifsRead} onDelete={(id) => setNotifications(prev => prev.filter(n => n.id !== id))} />}
        {activeTab === 'faculty-schedule' && <ScheduleManager user={currentUser!} schedules={schedules} setSchedules={setSchedules} onNotification={(msg, type) => addNotification({ type: type === 'success' ? 'upload' : 'rejection', message: msg, docType: 'note' })} onMarkAttendance={handleMarkAttendanceClick} />}
        {activeTab === 'faculty-attendance' && <FacultyAttendancePanel user={currentUser!} schedules={schedules} students={students} onSubmitAttendance={handleSubmitAttendance} selectedClassId={selectedClassForAttendance} />}
        {activeTab === 'realtime-analytics' && <RealtimeAttendanceDashboard user={currentUser!} attendanceRecords={attendanceRecords} students={students} />}
        {activeTab === 'hod-analytics' && <HODAnalyticsPage user={currentUser!} attendanceRecords={attendanceRecords} schedules={schedules} students={students} />}
        {activeTab === 'faculty-analytics' && <FacultyAnalyticsPage user={currentUser!} attendanceRecords={attendanceRecords} />}
        {activeTab === 'year-analytics' && <YearAnalyticsPage user={currentUser!} students={students} attendanceRecords={attendanceRecords} />}
        {activeTab === 'access-requests' && <AccessRequestsPage user={currentUser!} requests={accessRequests} onApprove={handleApproveAccessRequest} onReject={handleRejectAccessRequest} onDelete={(id) => setAccessRequests(prev => prev.filter(r => r.id !== id))} />}
        {activeTab === 'attendance' && <AttendanceDashboard user={currentUser} students={students} setStudents={setStudents} />}
        {activeTab === 'notes' && <Notes user={currentUser} notes={notes} setNotes={setNotes} students={students} onUploadNotification={(msg) => addNotification({ type: 'upload', message: msg, docType: 'note' })} onVettingNotification={(msg, status) => addNotification({ type: status === 'approved' ? 'approval' : 'rejection', message: msg, docType: 'note' })} />}
        {activeTab === 'events' && <EventsManager user={currentUser} events={events} setEvents={setEvents} onUploadNotification={(msg) => addNotification({ type: 'upload', message: msg, docType: 'event' })} onVettingNotification={(msg, status) => addNotification({ type: status === 'approved' ? 'approval' : 'rejection', message: msg, docType: 'event' })} />}
        {activeTab === 'timetable' && <TimetableManager user={currentUser} docs={docs} setDocs={setDocs} onUploadNotification={(msg) => addNotification({ type: 'upload', message: msg, docType: 'timetable' })} onVettingNotification={(msg, status) => addNotification({ type: status === 'approved' ? 'approval' : 'rejection', message: msg, docType: 'timetable' })} />}
        {activeTab === 'calculator' && <Calculator />}
        {activeTab === 'leave' && <LeaveManager user={currentUser} />}
        {activeTab === 'absentee-analytics' && <AbsenteeAnalyticsPage user={currentUser!} attendanceRecords={attendanceRecords} students={students} />}
      </main>

      {showAboutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 backdrop-blur-xl p-8">
          <div className="bg-white rounded-[4rem] w-full max-w-lg p-14 shadow-2xl animate-in zoom-in-95 border border-white/20">
            <div className="flex justify-between items-center mb-10">
                <h3 className="text-3xl font-black uppercase tracking-tighter">MZCET Abstract</h3>
                <button onClick={() => setShowAboutModal(false)} className="p-5 bg-gray-100 rounded-2xl hover:bg-gray-200 transition-colors"><X size={28}/></button>
            </div>
            <p className="text-gray-700 leading-relaxed font-bold italic mb-12 text-xl">"{aboutText}"</p>
            <button onClick={() => setShowAboutModal(false)} className="w-full py-8 bg-[#0a0f18] text-white rounded-[2.5rem] font-black uppercase tracking-[0.5em] text-[12px] hover:bg-blue-600 transition-colors shadow-2xl shadow-blue-100">ACKNOWLEDGE</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
