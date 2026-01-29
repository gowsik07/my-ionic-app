export type AttendanceStatus = 0 | 1 | 2 | undefined;

export interface User {
  id?: number;
  name: string;
  email: string;
  role: 'faculty' | 'hod' | 'admin' | 'super_admin';
  dept?: string;
  phone?: string;
  visibleDepartments?: string[];
}

export interface ClassAttendanceRecord {
  id: string;
  classId?: string;
  className: string;
  dept: string;
  day: string;
  period?: number;
  startTime: string;
  endTime: string;
  room: string;
  section?: string;
  facultyId?: number;
  facultyName: string;
  submittedAt: string;
  submittedTime: string;
  scheduledTime: string;
  isLate: boolean;
  studentAttendance: Record<string, AttendanceStatus>;
}

export interface Notification {
  id: string;
  type: 'upload' | 'approval' | 'rejection';
  message: string;
  docType: 'note' | 'event' | 'timetable';
  timestamp: string;
  read: boolean;
}

export interface Student {
  id: string;
  name: string;
  regNo: string;
  dept: string;
  section: string;
  year?: number;
  phone?: string;
}

export interface Schedule {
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
  status?: 'active' | 'pending_change' | 'rejected';
}

export function formatTime24To12(time24: string): string {
  const [hours, minutes] = time24.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
}
