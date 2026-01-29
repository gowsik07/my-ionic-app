import React, { useMemo, useState } from 'react';
import { User, ClassAttendanceRecord } from '../types';
import { BarChart3, TrendingUp, Users, Calendar, CheckCircle, AlertCircle, Filter, BookOpen, Phone, Download, TrendingDown, Award, Hourglass } from 'lucide-react';

interface YearAnalyticsPageProps {
  user: User;
  students: Array<{
    id: string;
    name: string;
    regNo: string;
    dept: string;
    section: string;
    year?: number;
    phone?: string;
  }>;
  attendanceRecords?: ClassAttendanceRecord[];
}

const YearAnalyticsPage: React.FC<YearAnalyticsPageProps> = ({
  user,
  students = [],
  attendanceRecords = []
}) => {
  const [selectedYear, setSelectedYear] = useState<number | 'ALL'>(1);
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const DEPARTMENTS = ['ALL', 'CSE', 'IT', 'AI&DS', 'MECH', 'CIVIL', 'EEE', 'ECE'];
  const YEARS = [1, 2, 3, 4];

  // Filter students by year and dept
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const yearMatch = selectedYear === 'ALL' || s.year === selectedYear;
      const deptMatch = selectedDept === 'ALL' || s.dept === selectedDept;
      return yearMatch && deptMatch;
    });
  }, [students, selectedYear, selectedDept]);

  // Calculate attendance for each student
  const studentAttendanceData = useMemo(() => {
    return filteredStudents.map(student => {
      // Get all attendance records for this student
      const studentRecords = attendanceRecords.filter(r => 
        r.studentAttendance && r.studentAttendance[student.id] !== undefined
      );

      // Count attendance
      let presentCount = 0;
      let absentCount = 0;
      let lateCount = 0;

      studentRecords.forEach(record => {
        const status = record.studentAttendance[student.id];
        if (status === 1) presentCount++;
        if (status === 0) absentCount++;
        if (status === 2) lateCount++;
      });

      const totalClasses = studentRecords.length;
      const attendancePercent = totalClasses > 0 
        ? ((presentCount / totalClasses) * 100).toFixed(1) 
        : 0;

      return {
        student,
        totalClasses,
        presentCount,
        absentCount,
        lateCount,
        attendancePercent: parseFloat(attendancePercent as string)
      };
    }).sort((a, b) => (a.student.name).localeCompare(b.student.name));
  }, [filteredStudents, attendanceRecords]);

  // Year-wise summary
  const yearSummary = useMemo(() => {
    const summary: Record<number, any> = {};

    YEARS.forEach(year => {
      const yearStudents = students.filter(s => s.year === year);
      const yearRecords = attendanceRecords.filter(r => 
        r.studentAttendance && 
        Object.keys(r.studentAttendance).some(sid => 
          yearStudents.find(ys => ys.id === sid)
        )
      );

      let totalPresent = 0;
      let totalAbsent = 0;
      let totalMarked = 0;

      yearRecords.forEach(record => {
        Object.entries(record.studentAttendance).forEach(([studentId, status]) => {
          if (yearStudents.find(ys => ys.id === studentId)) {
            totalMarked++;
            if (status === 1) totalPresent++;
            if (status === 0) totalAbsent++;
          }
        });
      });

      summary[year] = {
        totalStudents: yearStudents.length,
        totalMarked,
        totalPresent,
        totalAbsent,
        avgAttendance: totalMarked > 0 
          ? ((totalPresent / totalMarked) * 100).toFixed(1) 
          : 0
      };
    });

    return summary;
  }, [students, attendanceRecords]);

  // Department-year breakdown
  const deptYearBreakdown = useMemo(() => {
    const breakdown: Record<string, Record<number, any>> = {};

    DEPARTMENTS.forEach(dept => {
      if (dept === 'ALL') return;
      breakdown[dept] = {};

      YEARS.forEach(year => {
        const deptYearStudents = students.filter(s => s.dept === dept && s.year === year);
        const deptYearRecords = attendanceRecords.filter(r =>
          r.dept === dept && r.studentAttendance &&
          Object.keys(r.studentAttendance).some(sid =>
            deptYearStudents.find(dys => dys.id === sid)
          )
        );

        let totalPresent = 0;
        let totalMarked = 0;

        deptYearRecords.forEach(record => {
          Object.entries(record.studentAttendance).forEach(([studentId, status]) => {
            if (deptYearStudents.find(dys => dys.id === studentId)) {
              totalMarked++;
              if (status === 1) totalPresent++;
            }
          });
        });

        breakdown[dept][year] = {
          totalStudents: deptYearStudents.length,
          totalMarked,
          totalPresent,
          avgAttendance: totalMarked > 0 
            ? ((totalPresent / totalMarked) * 100).toFixed(1) 
            : 0
        };
      });
    });

    return breakdown;
  }, [students, attendanceRecords]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Professional Header with Gradient */}
        <div className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-blue-800 shadow-2xl">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-2000"></div>
          </div>
          
          <div className="relative px-6 sm:px-8 md:px-10 py-8 sm:py-12 md:py-16">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="p-3 sm:p-4 bg-white/20 backdrop-blur-md rounded-2xl ring-2 ring-white/30">
                  <BarChart3 size={28} className="text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tighter">Year Analytics</h1>
                  <p className="text-xs sm:text-sm font-bold text-blue-100">Real-time attendance & performance metrics</p>
                </div>
              </div>
              <button
                onClick={() => {
                  const data = studentAttendanceData.map(d => ({
                    Name: d.student.name,
                    'Reg No': d.student.regNo,
                    Year: d.student.year,
                    Dept: d.student.dept,
                    Classes: d.totalClasses,
                    Present: d.presentCount,
                    Absent: d.absentCount,
                    Late: d.lateCount,
                    'Attendance %': d.attendancePercent
                  }));
                  const csv = [Object.keys(data[0] || {}).join(','), ...data.map(r => Object.values(r).join(','))].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' });
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `year-analytics-${new Date().toISOString().split('T')[0]}.csv`;
                  a.click();
                  window.URL.revokeObjectURL(url);
                }}
                className="hidden sm:flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white font-bold rounded-xl transition-all hover:shadow-lg ring-1 ring-white/30"
              >
                <Download size={18} />
                <span className="hidden md:inline">Export</span>
              </button>
            </div>
            
            {/* Summary Stats in Header */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
              {[
                { label: 'Total Students', value: students.length, color: 'from-blue-400 to-blue-600' },
                { label: 'Years', value: YEARS.length, color: 'from-cyan-400 to-blue-500' },
                { label: 'Departments', value: DEPARTMENTS.filter(d => d !== 'ALL').length, color: 'from-purple-400 to-blue-600' },
                { label: 'Data Points', value: attendanceRecords.length, color: 'from-violet-400 to-purple-600' }
              ].map((stat, i) => (
                <div key={i} className="bg-white/10 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/20 hover:bg-white/15 transition-colors">
                  <p className="text-xs sm:text-xs font-bold text-blue-100 uppercase tracking-wider">{stat.label}</p>
                  <p className="text-lg sm:text-2xl font-black text-white mt-1">{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-black text-white/90 mb-3 uppercase tracking-wider flex items-center gap-2">
                <Calendar size={16} />
                Select Year
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value === 'ALL' ? 'ALL' : parseInt(e.target.value))}
                className="w-full px-4 py-3 border-2 border-white/30 bg-white/10 backdrop-blur-md text-white font-bold rounded-lg focus:border-white focus:outline-none focus:ring-2 focus:ring-white/30 transition-all placeholder-white/50"
              >
                <option value="ALL" className="bg-slate-900">All Years</option>
                {YEARS.map(year => (
                  <option key={year} value={year} className="bg-slate-900">Year {year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-black text-white/90 mb-3 uppercase tracking-wider flex items-center gap-2">
                <Users size={16} />
                Select Department
              </label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-4 py-3 border-2 border-white/30 bg-white/10 backdrop-blur-md text-white font-bold rounded-lg focus:border-white focus:outline-none focus:ring-2 focus:ring-white/30 transition-all placeholder-white/50"
              >
                {DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept} className="bg-slate-900">
                    {dept === 'ALL' ? 'All Departments' : dept}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-black text-white/90 mb-3 uppercase tracking-wider flex items-center gap-2">
                <Calendar size={16} />
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 border-2 border-white/30 bg-white/10 backdrop-blur-md text-white font-bold rounded-lg focus:border-white focus:outline-none focus:ring-2 focus:ring-white/30 transition-all placeholder-white/50"
              />
            </div>
          </div>
        </div>

        {/* Year Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {YEARS.map(year => {
            const data = yearSummary[year];
            const getYearColor = (y: number) => {
              const colors = ['from-blue-500 to-blue-700', 'from-purple-500 to-purple-700', 'from-pink-500 to-pink-700', 'from-emerald-500 to-emerald-700'];
              return colors[y - 1] || colors[0];
            };
            return (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`relative group p-6 rounded-2xl border-2 transition-all cursor-pointer text-left overflow-hidden ${
                  selectedYear === year
                    ? `bg-gradient-to-br ${getYearColor(year)} border-white/50 ring-4 ring-white/30 text-white shadow-xl scale-105`
                    : 'bg-white/10 backdrop-blur-md border-white/30 hover:border-white/50 hover:shadow-xl text-white hover:scale-105'
                }`}
              >
                {/* Animated background glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${getYearColor(year)} opacity-0 group-hover:opacity-30 transition-opacity duration-500 blur-2xl`}></div>
                
                <div className="relative flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest mb-1 opacity-90">Year {year}</p>
                    <h3 className="text-2xl sm:text-3xl font-black">{data.totalStudents}</h3>
                    <p className="text-xs font-bold opacity-80">Students</p>
                  </div>
                  <div className={`p-3 rounded-xl bg-white/20 backdrop-blur-md group-hover:bg-white/30 transition-all`}>
                    <BookOpen size={24} />
                  </div>
                </div>
                <div className="relative pt-4 border-t border-white/30">
                  <p className={`text-2xl sm:text-3xl font-black ${data.avgAttendance >= 80 ? 'text-emerald-200' : data.avgAttendance >= 60 ? 'text-yellow-200' : 'text-red-200'}`}>{data.avgAttendance}%</p>
                  <p className="text-xs font-bold opacity-80">Avg Attendance</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Department-Year Matrix */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/30 p-6 sm:p-8 mb-8 shadow-xl">
          <h2 className="text-2xl font-black text-white mb-6 uppercase tracking-tight flex items-center gap-3">
            <BarChart3 size={28} className="text-cyan-400" />
            Department-Year Breakdown
          </h2>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-white/30">
                  <th className="px-4 py-4 text-left font-black text-white/90 uppercase text-xs">Department</th>
                  {YEARS.map(year => (
                    <th key={year} className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Year {year}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DEPARTMENTS.map(dept => {
                  if (dept === 'ALL') return null;
                  return (
                    <tr key={dept} className="border-b border-white/20 hover:bg-white/10 transition-colors">
                      <td className="px-4 py-4 font-black text-white">{dept}</td>
                      {YEARS.map(year => {
                        const data = deptYearBreakdown[dept][year];
                        const isGood = data.avgAttendance >= 80;
                        const isOkay = data.avgAttendance >= 60;
                        return (
                          <td key={year} className="px-4 py-4 text-center">
                            <div className={`font-black ${isGood ? 'text-emerald-400' : isOkay ? 'text-yellow-400' : 'text-red-400'}`}>{data.totalStudents}</div>
                            <div className={`text-xs font-bold ${isGood ? 'text-emerald-300/80' : isOkay ? 'text-yellow-300/80' : 'text-red-300/80'}`}>{data.avgAttendance}%</div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Student Details Table */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/30 p-6 sm:p-8 shadow-xl">
          <h2 className="text-2xl font-black text-white mb-6 uppercase tracking-tight flex items-center gap-3">
            <Users size={28} className="text-cyan-400" />
            {selectedYear === 'ALL' ? 'All Students' : `Year ${selectedYear} Students`} 
            {selectedDept !== 'ALL' ? ` - ${selectedDept}` : ''}
          </h2>

          {studentAttendanceData.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle size={48} className="text-white/30 mx-auto mb-3" />
              <p className="text-white/60 font-bold">No students found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-white/30">
                    <th className="px-4 py-4 text-left font-black text-white/90 uppercase text-xs">Student Name</th>
                    <th className="px-4 py-4 text-left font-black text-white/90 uppercase text-xs">Reg No</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Year</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Dept</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Classes</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Present</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Absent</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Late</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {studentAttendanceData.map((data, idx) => (
                    <tr key={idx} className="border-b border-white/20 hover:bg-white/10 transition-colors">
                      <td className="px-4 py-4 font-black text-white">
                        <button
                          onClick={() => {
                            if (data.student.phone) {
                              window.location.href = `tel:${data.student.phone}`;
                            } else {
                              alert('Phone number not available');
                            }
                          }}
                          className="flex items-center gap-2 hover:text-cyan-400 hover:underline transition-colors group"
                          title={data.student.phone || 'No phone available'}
                        >
                          {data.student.name}
                          <Phone size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      </td>
                      <td className="px-4 py-4 font-bold text-white/80">{data.student.regNo}</td>
                      <td className="px-4 py-4 text-center font-bold text-white/80">{data.student.year || '-'}</td>
                      <td className="px-4 py-4 text-center font-bold text-white/80">{data.student.dept}</td>
                      <td className="px-4 py-4 text-center font-black text-white/90">{data.totalClasses}</td>
                      <td className="px-4 py-4 text-center font-black text-emerald-400">{data.presentCount}</td>
                      <td className="px-4 py-4 text-center font-black text-red-400">{data.absentCount}</td>
                      <td className="px-4 py-4 text-center font-black text-yellow-400">{data.lateCount}</td>
                      <td className="px-4 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black backdrop-blur-md ${
                          data.attendancePercent >= 80 
                            ? 'bg-emerald-500/30 text-emerald-200 ring-1 ring-emerald-400/50'
                            : data.attendancePercent >= 60
                            ? 'bg-yellow-500/30 text-yellow-200 ring-1 ring-yellow-400/50'
                            : 'bg-red-500/30 text-red-200 ring-1 ring-red-400/50'
                        }`}>
                          {data.attendancePercent}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Statistics Summary */}
        {studentAttendanceData.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="bg-gradient-to-br from-emerald-500/30 to-emerald-600/30 backdrop-blur-md rounded-2xl p-6 border border-emerald-400/50 text-center hover:border-emerald-300 transition-all hover:shadow-lg">
              <p className="text-xs font-black text-emerald-200 uppercase tracking-widest mb-2 flex items-center justify-center gap-2">
                <CheckCircle size={16} />
                Total Present
              </p>
              <p className="text-3xl font-black text-emerald-300">
                {studentAttendanceData.reduce((sum, d) => sum + d.presentCount, 0)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-red-500/30 to-red-600/30 backdrop-blur-md rounded-2xl p-6 border border-red-400/50 text-center hover:border-red-300 transition-all hover:shadow-lg">
              <p className="text-xs font-black text-red-200 uppercase tracking-widest mb-2 flex items-center justify-center gap-2">
                <AlertCircle size={16} />
                Total Absent
              </p>
              <p className="text-3xl font-black text-red-300">
                {studentAttendanceData.reduce((sum, d) => sum + d.absentCount, 0)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-yellow-500/30 to-yellow-600/30 backdrop-blur-md rounded-2xl p-6 border border-yellow-400/50 text-center hover:border-yellow-300 transition-all hover:shadow-lg">
              <p className="text-xs font-black text-yellow-200 uppercase tracking-widest mb-2 flex items-center justify-center gap-2">
                <Hourglass size={16} />
                Total Late
              </p>
              <p className="text-3xl font-black text-yellow-300">
                {studentAttendanceData.reduce((sum, d) => sum + d.lateCount, 0)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-cyan-500/30 to-blue-600/30 backdrop-blur-md rounded-2xl p-6 border border-cyan-400/50 text-center hover:border-cyan-300 transition-all hover:shadow-lg">
              <p className="text-xs font-black text-cyan-200 uppercase tracking-widest mb-2 flex items-center justify-center gap-2">
                <TrendingUp size={16} />
                Avg Attendance
              </p>
              <p className="text-3xl font-black text-cyan-300">
                {(studentAttendanceData.reduce((sum, d) => sum + d.attendancePercent, 0) / studentAttendanceData.length).toFixed(1)}%
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default YearAnalyticsPage;
