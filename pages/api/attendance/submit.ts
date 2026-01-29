import type { NextApiRequest, NextApiResponse } from 'next';
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mountzion_connect',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

type ResponseData = {
  success?: boolean;
  message?: string;
  recordId?: string;
  error?: string;
  details?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const connection = await pool.getConnection();

  try {
    const {
      id,
      classId,
      className,
      dept,
      day,
      period,
      room,
      startTime,
      endTime,
      facultyName,
      submittedAt,
      submittedTime,
      isLate,
      studentAttendance
    } = req.body;

    // Validate required fields
    if (!className || !dept || !facultyName || !studentAttendance) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        details: 'className, dept, facultyName, and studentAttendance are required'
      });
    }

    // Insert attendance record
    const [recordResult] = await connection.execute(
      `INSERT INTO attendance_records 
       (record_id, class_id, class_name, faculty_id, faculty_name, dept, day, period, room, 
        start_time, end_time, scheduled_time, submitted_time, submitted_at, is_late) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, classId, className, 1, facultyName, dept, day, period, room, 
       startTime, endTime, submittedTime, submittedAt, isLate ? 1 : 0]
    );

    const attendanceRecordId = (recordResult as any).insertId;

    // Insert student attendance details
    for (const [studentId, status] of Object.entries(studentAttendance)) {
      const statusText = status === 1 ? 'present' : status === 0 ? 'absent' : 'late';
      
      await connection.execute(
        `INSERT INTO attendance_details (attendance_record_id, student_id, status) 
         VALUES (?, ?, ?)`,
        [attendanceRecordId, studentId, statusText]
      );

      // If absent, record in absentee_records
      if (status === 0) {
        const [studentData] = await connection.execute(
          `SELECT phone FROM students WHERE id = ?`,
          [studentId]
        );
        
        const phone = (studentData as any)[0]?.phone;
        
        await connection.execute(
          `INSERT INTO absentee_records (student_id, attendance_detail_id, dept, date, phone) 
           VALUES (?, ?, ?, CURDATE(), ?)`,
          [studentId, attendanceRecordId, dept, phone]
        );
      }
    }

    // Log the action
    await connection.execute(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_value, timestamp) 
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [1, 'CREATE', 'ATTENDANCE', attendanceRecordId, JSON.stringify(req.body)]
    );

    res.status(200).json({ 
      success: true, 
      message: 'Attendance submitted successfully',
      recordId: attendanceRecordId 
    });

  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ 
      error: 'Failed to submit attendance',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  } finally {
    await connection.release();
  }
}
