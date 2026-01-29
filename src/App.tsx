import React, { useState, useEffect } from 'react';
import { User, Note, AcademicDoc, AppNotification, AppEvent, Student, AttendanceStatus, ClassAttendanceRecord, DeptAccessRequest } from './types';
import Login from './components/Login';
import Navbar from './components/Navbar';
import Calculator from './components/Calculator';
import Notes from './components/Notes';
import NotificationCenter from './components/NotificationCenter';
import AttendanceDashboard from './components/AttendanceDashboard';
import TimetableManager from './components/TimetableManager';
import ScheduleManager from './components/ScheduleManager';
import EventsManager from './components/EventsManager';
import LeaveManager from './components/LeaveManager';
import FacultyAttendancePanel from './components/FacultyAttendancePanel';
import FacultyAnalyticsPage from './components/FacultyAnalyticsPage';
import YearAnalyticsPage from './components/YearAnalyticsPage';
import AccessRequestsPage from './components/AccessRequestsPage';
import AbsenteeAnalyticsPage from './components/AbsenteeAnalyticsPage';
import HODAnalyticsPage from './components/HODAnalyticsPage';
import { 
  Calendar, UserCheck, Trophy, Info, Phone, Clock, 
  Calculator as CalcIcon, BookOpen, ChevronRight, 
  ArrowRight, ShieldCheck, FileQuestion, LayoutDashboard, 
  TrendingUp, Users, FileText, Bell, GraduationCap,
  X, CheckCircle, MapPin, Award, Sparkles, Zap,
  FileBadge, BarChart3, AlertCircle
} from 'lucide-react';
import { generateAboutContent } from './services/geminiService';

function App() {
  // ...existing code...
}

export default App;