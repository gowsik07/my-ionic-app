import React, { useMemo, useState, useEffect } from 'react';
import { User, ClassAttendanceRecord } from '../types';
import { 
  TrendingUp, Users, CheckCircle, AlertCircle, Clock, 
  BarChart3, Activity, Zap, TrendingDown, Award 
} from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend, PieChart, Pie } from 'recharts';

interface RealtimeAttendanceDashboardProps {
  user: User;
  attendanceRecords: ClassAttendanceRecord[];
  students: Array<{ id: string; name: string; dept: string; year?: number; phone?: string; }>;
}

const RealtimeAttendanceDashboard: React.FC<RealtimeAttendanceDashboardProps> = ({
  user,
  attendanceRecords = [],
  students = []
}) => {
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  const isHOD = user?.name?.toLowerCase().includes('hod');

  const [selectedMetric, setSelectedMetric] = useState<'overview' | 'trends' | 'department' | 'risk'>('overview');

  useEffect(() => {
    console.log('🔄 RealtimeAttendanceDashboard MOUNTED or PROPS CHANGED');
    console.log('   attendanceRecords:', attendanceRecords.length, 'records');
    console.log('   First record:', attendanceRecords[0]);
  }, [attendanceRecords]);

  // Calculate real-time metrics
  const realTimeMetrics = useMemo(() => {
    console.log('📊 RealtimeAttendanceDashboard received records:', attendanceRecords.length);
    console.log('📋 First record:', attendanceRecords[0]);
    
    const totalRecords = attendanceRecords.length;
    const latestRecords = attendanceRecords.slice(0, 50); // Last 50 records

    let totalPresent = 0;
    let totalAbsent = 0;
    let totalLate = 0;
    let totalMarked = 0;

    latestRecords.forEach(record => {
      Object.values(record.studentAttendance).forEach((status: any) => {
        totalMarked++;
        if (status === 1) totalPresent++;
        if (status === 0) totalAbsent++;
        if (status === 2) totalLate++;
      });
    });
    
    console.log('✅ Calculated metrics - Present:', totalPresent, 'Absent:', totalAbsent, 'Late:', totalLate);

    const avgAttendance = totalMarked > 0 ? ((totalPresent / totalMarked) * 100).toFixed(1) : 0;
    const absenteeRate = totalMarked > 0 ? ((totalAbsent / totalMarked) * 100).toFixed(1) : 0;
    const lateRate = totalMarked > 0 ? ((totalLate / totalMarked) * 100).toFixed(1) : 0;

    return {
      totalRecords,
      totalPresent,
      totalAbsent,
      totalLate,
      avgAttendance,
      absenteeRate,
      lateRate,
      totalMarked
    };
  }, [attendanceRecords]);

  // Department-wise metrics
  const deptMetrics = useMemo(() => {
    const metrics: Record<string, any> = {};

    attendanceRecords.forEach(record => {
      if (!metrics[record.dept]) {
        metrics[record.dept] = { present: 0, absent: 0, late: 0, total: 0, classes: 0 };
      }
      metrics[record.dept].classes++;

      Object.values(record.studentAttendance).forEach((status: any) => {
        metrics[record.dept].total++;
        if (status === 1) metrics[record.dept].present++;
        if (status === 0) metrics[record.dept].absent++;
        if (status === 2) metrics[record.dept].late++;
      });
    });

    return Object.entries(metrics).map(([dept, data]) => ({
      dept,
      attendance: data.total > 0 ? ((data.present / data.total) * 100).toFixed(1) : 0,
      classes: data.classes,
      absent: data.absent,
      late: data.late
    }));
  }, [attendanceRecords]);

  // Trend data - attendance over time
  const trendData = useMemo(() => {
    const trends: Record<string, any> = {};
    const sortedRecords = [...attendanceRecords].reverse();

    sortedRecords.slice(0, 20).forEach(record => {
      const date = new Date(record.submittedAt).toLocaleDateString('en-IN');
      if (!trends[date]) {
        trends[date] = { date, present: 0, absent: 0, late: 0, total: 0 };
      }

      Object.values(record.studentAttendance).forEach((status: any) => {
        trends[date].total++;
        if (status === 1) trends[date].present++;
        if (status === 0) trends[date].absent++;
        if (status === 2) trends[date].late++;
      });
    });

    return Object.values(trends).reverse();
  }, [attendanceRecords]);

  // Risk students - frequently absent
  const riskStudents = useMemo(() => {
    const studentAbsence: Record<string, number> = {};
    const studentData: Record<string, any> = {};

    attendanceRecords.forEach(record => {
      Object.entries(record.studentAttendance).forEach(([studentId, status]) => {
        if (status === 0) {
          studentAbsence[studentId] = (studentAbsence[studentId] || 0) + 1;
        }
        if (!studentData[studentId]) {
          const student = students.find(s => s.id === studentId);
          studentData[studentId] = student || { id: studentId, name: 'Unknown', dept: 'N/A', phone: '' };
        }
      });
    });

    return Object.entries(studentAbsence)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([studentId, absenceCount]) => ({
        ...studentData[studentId],
        absenceCount
      }));
  }, [attendanceRecords, students]);

  const pieData = [
    { name: 'Present', value: realTimeMetrics.totalPresent, color: '#10b981' },
    { name: 'Absent', value: realTimeMetrics.totalAbsent, color: '#ef4444' },
    { name: 'Late', value: realTimeMetrics.totalLate, color: '#f59e0b' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Professional Header */}
        <div className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-blue-800 shadow-2xl">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl animate-pulse animation-delay-2000"></div>
          </div>

          <div className="relative px-6 sm:px-8 md:px-10 py-8 sm:py-12 md:py-16">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="p-3 sm:p-4 bg-white/20 backdrop-blur-md rounded-2xl ring-2 ring-white/30">
                  <Activity size={28} className="text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tighter">Real-time Attendance</h1>
                  <p className="text-xs sm:text-sm font-bold text-blue-100">Smart Analytics System</p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-emerald-400/20 backdrop-blur-md rounded-xl text-emerald-200 font-bold text-sm border border-emerald-300/50">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                Live Analysis
              </div>
            </div>

            {/* Key Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/20 hover:bg-white/15 transition-colors">
                <p className="text-xs sm:text-xs font-bold text-blue-100 uppercase tracking-wider">Present</p>
                <p className="text-lg sm:text-2xl font-black text-emerald-300 mt-1">{realTimeMetrics.totalPresent}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/20 hover:bg-white/15 transition-colors">
                <p className="text-xs sm:text-xs font-bold text-blue-100 uppercase tracking-wider">Absent</p>
                <p className="text-lg sm:text-2xl font-black text-red-300 mt-1">{realTimeMetrics.totalAbsent}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/20 hover:bg-white/15 transition-colors">
                <p className="text-xs sm:text-xs font-bold text-blue-100 uppercase tracking-wider">Late</p>
                <p className="text-lg sm:text-2xl font-black text-yellow-300 mt-1">{realTimeMetrics.totalLate}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 sm:p-4 border border-white/20 hover:bg-white/15 transition-colors">
                <p className="text-xs sm:text-xs font-bold text-blue-100 uppercase tracking-wider">Avg Attendance</p>
                <p className="text-lg sm:text-2xl font-black text-cyan-300 mt-1">{realTimeMetrics.avgAttendance}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Metric Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {['overview', 'trends', 'department', 'risk'].map(metric => (
            <button
              key={metric}
              onClick={() => setSelectedMetric(metric as any)}
              className={`p-3 sm:p-4 rounded-xl font-bold uppercase text-xs sm:text-sm transition-all ${
                selectedMetric === metric
                  ? 'bg-cyan-500 text-white shadow-lg'
                  : 'bg-white/10 text-white/70 border border-white/20 hover:border-white/50'
              }`}
            >
              {metric === 'overview' && '📊 Overview'}
              {metric === 'trends' && '📈 Trends'}
              {metric === 'department' && '🏢 Departments'}
              {metric === 'risk' && '⚠️ Risk'}
            </button>
          ))}
        </div>

        {/* Overview */}
        {selectedMetric === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Pie Chart */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/30 p-6 shadow-xl">
              <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
                <BarChart3 size={24} className="text-cyan-400" />
                Attendance Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value} students`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Stats Cards */}
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-emerald-500/30 to-emerald-600/30 backdrop-blur-md rounded-2xl p-6 border border-emerald-400/50">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle size={24} className="text-emerald-300" />
                  <span className="font-bold text-emerald-200">Attendance Rate</span>
                </div>
                <p className="text-4xl font-black text-emerald-300">{realTimeMetrics.avgAttendance}%</p>
                <p className="text-emerald-200/80 text-sm mt-2">Based on {realTimeMetrics.totalMarked} recorded students</p>
              </div>

              <div className="bg-gradient-to-br from-red-500/30 to-red-600/30 backdrop-blur-md rounded-2xl p-6 border border-red-400/50">
                <div className="flex items-center gap-3 mb-3">
                  <AlertCircle size={24} className="text-red-300" />
                  <span className="font-bold text-red-200">Absentee Rate</span>
                </div>
                <p className="text-4xl font-black text-red-300">{realTimeMetrics.absenteeRate}%</p>
                <p className="text-red-200/80 text-sm mt-2">{realTimeMetrics.totalAbsent} students absent</p>
              </div>

              <div className="bg-gradient-to-br from-yellow-500/30 to-yellow-600/30 backdrop-blur-md rounded-2xl p-6 border border-yellow-400/50">
                <div className="flex items-center gap-3 mb-3">
                  <Clock size={24} className="text-yellow-300" />
                  <span className="font-bold text-yellow-200">Late Rate</span>
                </div>
                <p className="text-4xl font-black text-yellow-300">{realTimeMetrics.lateRate}%</p>
                <p className="text-yellow-200/80 text-sm mt-2">{realTimeMetrics.totalLate} students late</p>
              </div>
            </div>
          </div>
        )}

        {/* Trends */}
        {selectedMetric === 'trends' && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/30 p-6 shadow-xl">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
              <TrendingUp size={24} className="text-cyan-400" />
              Attendance Trends (Last 20 Days)
            </h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.2)' }} />
                <Legend />
                <Line type="monotone" dataKey="present" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} />
                <Line type="monotone" dataKey="late" stroke="#f59e0b" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Department Analytics */}
        {selectedMetric === 'department' && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/30 p-6 shadow-xl">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
              <BarChart3 size={24} className="text-cyan-400" />
              Department-wise Attendance
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-white/30">
                    <th className="px-4 py-4 text-left font-black text-white/90 uppercase text-xs">Department</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Attendance %</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Classes</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Absent</th>
                    <th className="px-4 py-4 text-center font-black text-white/90 uppercase text-xs">Late</th>
                  </tr>
                </thead>
                <tbody>
                  {deptMetrics.map((dept, idx) => (
                    <tr key={idx} className="border-b border-white/20 hover:bg-white/10 transition-colors">
                      <td className="px-4 py-4 font-black text-white">{dept.dept}</td>
                      <td className="px-4 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-black ${
                          parseFloat(dept.attendance as any) >= 80 ? 'bg-emerald-400/30 text-emerald-300' :
                          parseFloat(dept.attendance as any) >= 60 ? 'bg-yellow-400/30 text-yellow-300' :
                          'bg-red-400/30 text-red-300'
                        }`}>
                          {dept.attendance}%
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center text-white font-bold">{dept.classes}</td>
                      <td className="px-4 py-4 text-center text-red-300 font-bold">{dept.absent}</td>
                      <td className="px-4 py-4 text-center text-yellow-300 font-bold">{dept.late}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Risk Students */}
        {selectedMetric === 'risk' && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/30 p-6 shadow-xl">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
              <AlertCircle size={24} className="text-red-400" />
              High-Risk Students (Top Absentees)
            </h3>
            <div className="space-y-3">
              {riskStudents.length === 0 ? (
                <p className="text-white/60 text-center py-8">No absentee data yet</p>
              ) : (
                riskStudents.map((student, idx) => (
                  <div key={idx} className="bg-white/5 border border-white/20 rounded-lg p-4 hover:bg-white/10 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-black text-white">{student.name}</p>
                        <p className="text-white/60 text-xs mt-1">{student.dept}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-red-400">{student.absenceCount}</p>
                        <p className="text-white/60 text-xs mt-1">Absences</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RealtimeAttendanceDashboard;
