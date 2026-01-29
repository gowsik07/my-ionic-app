// Attendance Database Service
import sql from 'mssql';
import { connectDB } from '../config/database';

export class AttendanceService {
  // Store attendance record in database
  static async saveAttendanceRecord(record: any) {
    try {
      const pool = await connectDB();
      
      const request = pool.request();
      
      // Insert attendance record
      const recordResult = await request
        .input('record_id', sql.VarChar(50), record.id)
        .input('class_id', sql.Int, record.classId)
        .input('class_name', sql.VarChar(100), record.className)
        .input('faculty_id', sql.Int, record.facultyId)
        .input('faculty_name', sql.VarChar(100), record.facultyName)
        .input('dept', sql.VarChar(50), record.dept)
        .input('day', sql.VarChar(20), record.day)
        .input('room', sql.VarChar(50), record.room)
        .input('start_time', sql.Time, record.startTime)
        .input('end_time', sql.Time, record.endTime)
        .input('scheduled_time', sql.Time, record.scheduledTime)
        .input('submitted_time', sql.Time, record.submittedTime)
        .input('submitted_at', sql.DateTime, new Date(record.submittedAt))
        .input('is_late', sql.Bit, record.isLate ? 1 : 0)
        .query(`
          INSERT INTO attendance_records 
          (record_id, class_id, class_name, faculty_id, faculty_name, dept, day, room, start_time, end_time, scheduled_time, submitted_time, submitted_at, is_late)
          VALUES 
          (@record_id, @class_id, @class_name, @faculty_id, @faculty_name, @dept, @day, @room, @start_time, @end_time, @scheduled_time, @submitted_time, @submitted_at, @is_late)
        `);

      const attendanceRecordId = recordResult.recordset[0]?.id || record.id;

      // Insert individual student attendance
      for (const [studentId, status] of Object.entries(record.studentAttendance)) {
        const statusText = status === 1 ? 'present' : status === 0 ? 'absent' : 'late';
        
        await pool.request()
          .input('attendance_record_id', sql.Int, attendanceRecordId)
          .input('student_id', sql.Int, parseInt(studentId))
          .input('status', sql.VarChar(20), statusText)
          .query(`
            INSERT INTO attendance_details (attendance_record_id, student_id, status)
            VALUES (@attendance_record_id, @student_id, @status)
          `);
      }

      return { success: true, id: attendanceRecordId };
    } catch (error) {
      console.error('Error saving attendance:', error);
      throw error;
    }
  }

  // Get submitted attendance records (locked records)
  static async getSubmittedAttendance(facultyId: number, date: string) {
    try {
      const pool = await connectDB();
      
      const result = await pool.request()
        .input('faculty_id', sql.Int, facultyId)
        .input('date', sql.Date, date)
        .query(`
          SELECT * FROM attendance_records 
          WHERE faculty_id = @faculty_id AND CAST(submitted_at AS DATE) = @date
          ORDER BY submitted_at DESC
        `);

      return result.recordset;
    } catch (error) {
      console.error('Error fetching submitted attendance:', error);
      return [];
    }
  }

  // Check if attendance for a class is already submitted
  static async isAttendanceSubmitted(classId: string, date: string) {
    try {
      const pool = await connectDB();
      
      const result = await pool.request()
        .input('class_id', sql.VarChar(50), classId)
        .input('date', sql.Date, date)
        .query(`
          SELECT COUNT(*) as count FROM attendance_records 
          WHERE class_id = @class_id AND CAST(submitted_at AS DATE) = @date
        `);

      return result.recordset[0].count > 0;
    } catch (error) {
      console.error('Error checking attendance submission:', error);
      return false;
    }
  }

  // Get attendance details for a submitted record
  static async getAttendanceDetails(recordId: string) {
    try {
      const pool = await connectDB();
      
      const result = await pool.request()
        .input('record_id', sql.VarChar(50), recordId)
        .query(`
          SELECT ad.*, s.name, s.reg_no FROM attendance_details ad
          JOIN students s ON ad.student_id = s.id
          WHERE ad.attendance_record_id = @record_id
        `);

      return result.recordset;
    } catch (error) {
      console.error('Error fetching attendance details:', error);
      return [];
    }
  }
}
