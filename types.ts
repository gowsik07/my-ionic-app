export type AttendanceStatus = 1 | 0 | 2 | undefined;

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'student' | 'faculty' | 'admin' | 'super_admin' | 'hod';
  dept: string;
  visibleDepartments?: string[];
  profilePicture?: string;
  contact?: string;
}

export interface Note {
  id: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  department: string;
  year: number;
  semester: number;
  unit: number;
  author: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  content: string;
  downloadCount: number;
  downloadedBy: string[];
  downloadRecords: Array<{ userId: string; timestamp: string }>;
  version: number;
  fileName: string;
  fileUrl: string;
}

export interface AcademicDoc {
  id: string;
  title: string;
  type: 'academic' | 'administrative' | 'circular';
  subType: string;
  dept: string;
  uploadedBy: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  fileUrl: string;
  viewCount: number;
}

export interface AppNotification {
  id: string;
  type: 'upload' | 'approval' | 'rejection' | 'reminder' | 'info';
  message: string;
  docType: 'note' | 'event' | 'timetable' | 'attendance' | 'leave' | 'access';
  time: string;
  isRead: boolean;
}

export interface AppEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  organizer: string;
  posterUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  viewCount: number;
  interestedCount: number;
  likesCount: number;
  department: string;
}

export interface Student {
  id: string;
  name: string;
  regNo: string;
  dept: string;
  year: number;
  section: string;
  roomNo: string;
  contact: string;
  attendance: AttendanceStatus[];
  weeklyAttendance: Record<string, AttendanceStatus[]>;
  attendancePercentage: number;
  riskLevel: 'Normal' | 'Warning' | 'Critical';
  continuousLateCount: number;
}

export interface ClassAttendanceRecord {
  id: string;
  classId: string;
  className: string;
  dept: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
  facultyId: number;
  facultyName: string;
  submittedAt: string;
  submittedTime: string;
  scheduledTime: string;
  isLate: boolean;
  studentAttendance: Record<string, AttendanceStatus>;
}

export interface DeptAccessRequest {
  id: string;
  facultyName: string;
  facultyId: string;
  requestedDept: string;
  homeDept: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  respondedAt?: string;
  respondedBy?: string;
  rejectionReason?: string;
}

export const formatTime24To12 = (time24: string): string => {
  const [hours, minutes] = time24.split(':').map(Number);
  const isPM = hours >= 12;
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${isPM ? 'PM' : 'AM'}`;
};