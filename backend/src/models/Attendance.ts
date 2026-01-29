// Attendance Model
export interface AttendanceRecord {
  id?: number;
  record_id: string;
  class_id?: number;
  class_name: string;
  faculty_id: number;
  faculty_name: string;
  dept: string;
  day: string;
  period: number;
  room: string;
  start_time: string;
  end_time: string;
  submitted_at: Date;
  is_late: boolean;
}

export interface AttendanceDetail {
  id?: number;
  attendance_record_id: number;
  student_id: number;
  status: 'present' | 'absent' | 'late';
  created_at?: Date;
}
