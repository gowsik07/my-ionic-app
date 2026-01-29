import React, { useMemo, useState } from 'react';
import { User, ClassAttendanceRecord } from '../types';
import { BarChart3, TrendingUp, Users, Calendar, CheckCircle, AlertCircle, Download, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface HODAnalyticsPageProps {
  user: User;
  attendanceRecords: ClassAttendanceRecord[];
  schedules: Array<{
    id: string;
    className: string;
    dept: string;
    day: string;
    period?: number;
    addedBy?: string;
  }>;
  students?: Array<{
    id: string;
    name: string;
    regNo: string;
    dept: string;
    section: string;
  }>;
}

const HODAnalyticsPage: React.FC<HODAnalyticsPageProps> = ({
  user,
  attendanceRecords = [],
  schedules = [],
  students = []
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Get all faculty in HOD's department
  const deptFaculty = useMemo(() => {
    return Array.from(new Set(
      schedules
        .filter(s => s.dept === user.dept)
        .map(s => s.addedBy)
    )).filter(Boolean);
  }, [schedules, user.dept]);

  // Get dept attendance records (only for this dept)
  const deptAttendanceRecords = useMemo(() => {
    return attendanceRecords.filter(r => r.dept === user.dept);
  }, [attendanceRecords, user.dept]);

  // Filter by date
  const dateFilteredRecords = useMemo(() => {
    return deptAttendanceRecords.filter(r => {
      const recordDate = new Date(r.submittedAt).toISOString().split('T')[0];
      return recordDate === selectedDate;
    });
  }, [deptAttendanceRecords, selectedDate]);

  // Calculate stats
  const stats = useMemo(() => {
    const totalSubmissions = deptAttendanceRecords.length;
    const totalClasses = deptAttendanceRecords.reduce((sum, r) => 
      sum + Object.keys(r.studentAttendance || {}).length, 0
    );
    const totalPresent = deptAttendanceRecords.reduce((sum, r) => 
      sum + Object.values(r.studentAttendance || {}).filter(v => v === 1).length, 0
    );
    const onTimeSubmissions = deptAttendanceRecords.filter(r => !r.isLate).length;

    return {
      totalSubmissions,
      totalClasses,
      totalPresent,
      avgAttendance: totalClasses > 0 ? ((totalPresent / totalClasses) * 100).toFixed(1) : 0,
      onTimeRate: totalSubmissions > 0 ? ((onTimeSubmissions / totalSubmissions) * 100).toFixed(1) : 0
    };
  }, [deptAttendanceRecords]);

  // Faculty performance
  const facultyPerformance = useMemo(() => {
    return deptFaculty.map(faculty => {
      const facultyRecords = deptAttendanceRecords.filter(r => r.facultyName === faculty);
      const totalSubmitted = facultyRecords.length;
      const onTime = facultyRecords.filter(r => !r.isLate).length;
      const totalStudents = facultyRecords.reduce((sum, r) => 
        sum + Object.keys(r.studentAttendance || {}).length, 0
      );
      const presentCount = facultyRecords.reduce((sum, r) => 
        sum + Object.values(r.studentAttendance || {}).filter(v => v === 1).length, 0
      );

      return {
        faculty,
        totalSubmitted,
        onTime,
        onTimeRate: totalSubmitted > 0 ? ((onTime / totalSubmitted) * 100).toFixed(1) : 0,
        avgAttendance: totalStudents > 0 ? ((presentCount / totalStudents) * 100).toFixed(1) : 0,
        totalStudents
      };
    }).sort((a, b) => parseInt(b.onTimeRate) - parseInt(a.onTimeRate));
  }, [deptFaculty, deptAttendanceRecords]);

  // Recent submissions
  const recentSubmissions = useMemo(() => {
    return deptAttendanceRecords
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
      .slice(0, 10);
  }, [deptAttendanceRecords]);

  const handleExportPDF = (record: ClassAttendanceRecord) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    let yPosition = margin;

    // Header
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('ATTENDANCE SHEET', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    // Date info
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Date: ${new Date(record.submittedAt).toLocaleDateString('en-IN')}`, margin, yPosition);
    doc.text(`Submitted: ${record.submittedTime}`, pageWidth - margin - 40, yPosition);
    yPosition += 8;

    // Class Details
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.text('CLASS DETAILS', margin, yPosition);
    yPosition += 7;

    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    const classDetails = [
      [`Class Name: ${record.className}`, `Department: ${record.dept}`],
      [`Faculty: ${record.facultyName}`, `Room: ${record.room}`],
      [`Day: ${record.day}`, `Time: ${record.startTime} - ${record.endTime}`],
      [`Status: ${record.isLate ? '⚠ LATE SUBMISSION' : '✓ ON-TIME'}`, '']
    ];

    classDetails.forEach(([left, right]) => {
      doc.text(left, margin, yPosition);
      if (right) doc.text(right, pageWidth / 2, yPosition);
      yPosition += 6;
    });

    yPosition += 5;

    // Attendance Table
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.text('STUDENT ATTENDANCE', margin, yPosition);
    yPosition += 8;

    const tableData = Object.entries(record.studentAttendance || {}).map(([studentId, status]) => {
      const student = students.find(s => s.id === studentId);
      const statusText = status === 1 ? 'PRESENT' : status === 0 ? 'ABSENT' : 'LATE';
      return [
        student?.name || 'Unknown',
        student?.regNo || '-',
        statusText
      ];
    });

    (doc as any).autoTable({
      head: [['Student Name', 'Reg No', 'Status']],
      body: tableData,
      startY: yPosition,
      margin: margin,
      theme: 'grid',
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 10
      }
    });

    // Save with date-wise naming
    const date = selectedDate;
    const fileName = `Attendance_${user.dept}_${record.className.replace(/\s+/g, '_')}_${date}.pdf`;
    doc.save(fileName);
  };

  const handlePrintPDF = (record: ClassAttendanceRecord) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    let yPosition = margin;

    // Header
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('ATTENDANCE SHEET', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    // Date info
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Date: ${new Date(record.submittedAt).toLocaleDateString('en-IN')}`, margin, yPosition);
    doc.text(`Submitted: ${record.submittedTime}`, pageWidth - margin - 40, yPosition);
    yPosition += 8;

    // Class Details
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.text('CLASS DETAILS', margin, yPosition);
    yPosition += 7;

    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    const classDetails = [
      [`Class Name: ${record.className}`, `Department: ${record.dept}`],
      [`Faculty: ${record.facultyName}`, `Room: ${record.room}`],
      [`Day: ${record.day}`, `Time: ${record.startTime} - ${record.endTime}`],
      [`Status: ${record.isLate ? '⚠ LATE SUBMISSION' : '✓ ON-TIME'}`, '']
    ];

    classDetails.forEach(([left, right]) => {
      doc.text(left, margin, yPosition);
      if (right) doc.text(right, pageWidth / 2, yPosition);
      yPosition += 6;
    });

    yPosition += 5;

    // Attendance Table
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.text('STUDENT ATTENDANCE', margin, yPosition);
    yPosition += 8;

    const tableData = Object.entries(record.studentAttendance || {}).map(([studentId, status]) => {
      const student = students.find(s => s.id === studentId);
      const statusText = status === 1 ? 'PRESENT' : status === 0 ? 'ABSENT' : 'LATE';
      return [
        student?.name || 'Unknown',
        student?.regNo || '-',
        statusText
      ];
    });

    (doc as any).autoTable({
      head: [['Student Name', 'Reg No', 'Status']],
      body: tableData,
      startY: yPosition,
      margin: margin,
      theme: 'grid',
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 10
      }
    });

    // Print instead of save
    doc.autoPrint();
    window.open(doc.output('bloburi'), '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter mb-2">Department Analytics</h1>
          <p className="text-sm md:text-base font-bold text-gray-500">{user.dept} • Real-time attendance data</p>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 border-2 border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest">Total Submissions</p>
              <CheckCircle size={20} className="text-blue-600" />
            </div>
            <p className="text-4xl font-black text-blue-600">{stats.totalSubmissions}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border-2 border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest">Avg Attendance</p>
              <TrendingUp size={20} className="text-emerald-600" />
            </div>
            <p className="text-4xl font-black text-emerald-600">{stats.avgAttendance}%</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border-2 border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest">On-Time Rate</p>
              <Calendar size={20} className="text-purple-600" />
            </div>
            <p className="text-4xl font-black text-purple-600">{stats.onTimeRate}%</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border-2 border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest">Faculty</p>
              <Users size={20} className="text-amber-600" />
            </div>
            <p className="text-4xl font-black text-amber-600">{deptFaculty.length}</p>
          </div>
        </div>

        {/* Faculty Performance */}
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 sm:p-8 mb-8">
          <h2 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">Faculty Performance</h2>
          
          {facultyPerformance.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle size={48} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-bold">No attendance data yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="px-4 py-4 text-left font-black text-gray-700 uppercase text-sm">Faculty Name</th>
                    <th className="px-4 py-4 text-center font-black text-gray-700 uppercase text-sm">Submissions</th>
                    <th className="px-4 py-4 text-center font-black text-gray-700 uppercase text-sm">On-Time</th>
                    <th className="px-4 py-4 text-center font-black text-gray-700 uppercase text-sm">On-Time %</th>
                    <th className="px-4 py-4 text-center font-black text-gray-700 uppercase text-sm">Avg Attendance</th>
                  </tr>
                </thead>
                <tbody>
                  {facultyPerformance.map((perf, idx) => (
                    <tr key={idx} className="border-b border-gray-200 hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-4 font-black text-gray-900">{perf.faculty}</td>
                      <td className="px-4 py-4 text-center font-black text-gray-700">{perf.totalSubmitted}</td>
                      <td className="px-4 py-4 text-center font-black text-emerald-600">{perf.onTime}</td>
                      <td className="px-4 py-4 text-center font-black text-purple-600">{perf.onTimeRate}%</td>
                      <td className="px-4 py-4 text-center font-black text-blue-600">{perf.avgAttendance}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Submissions */}
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 sm:p-8">
          <h2 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">Recent Submissions</h2>
          
          {recentSubmissions.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle size={48} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-bold">No submissions yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentSubmissions.map((record, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-blue-50 transition-all">
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-gray-900 truncate">{record.className}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm font-bold text-gray-600">
                      <span>{record.facultyName}</span>
                      <span>{record.day}</span>
                      <span>P{record.period || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <p className="text-xs font-black text-gray-500">{record.submittedTime}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {record.isLate ? (
                        <>
                          <AlertCircle size={14} className="text-red-600" />
                          <span className="text-[10px] font-black text-red-600">LATE</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle size={14} className="text-emerald-600" />
                          <span className="text-[10px] font-black text-emerald-600">ON-TIME</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HODAnalyticsPage;
