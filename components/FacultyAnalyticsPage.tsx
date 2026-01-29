import React, { useMemo } from 'react';
import { User, ClassAttendanceRecord } from '../types';
import {
  BarChart3, Activity, Target, Zap, Users, CheckCircle, Clock, AlertCircle, Download
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, ScatterChart, Scatter
} from 'recharts';

interface FacultyAnalyticsPageProps {
  user: User;
  attendanceRecords: ClassAttendanceRecord[];
}

const FacultyAnalyticsPage: React.FC<FacultyAnalyticsPageProps> = ({
  user,
  attendanceRecords
}) => {
  const isAdmin = user.role === 'admin' || user.role === 'super_admin';

  // Calculate faculty analytics
  const facultyAnalytics = useMemo(() => {
    const facultyMap = new Map<number, {
      id: number;
      name: string;
      dept: string;
      totalClasses: number;
      onTimeSubmissions: number;
      lateSubmissions: number;
      totalSubmissionMinutes: number;
    }>();

    // Build faculty map from records
    attendanceRecords.forEach(record => {
      if (!facultyMap.has(record.facultyId)) {
        facultyMap.set(record.facultyId, {
          id: record.facultyId,
          name: record.facultyName,
          dept: record.dept,
          totalClasses: 0,
          onTimeSubmissions: 0,
          lateSubmissions: 0,
          totalSubmissionMinutes: 0
        });
      }

      const faculty = facultyMap.get(record.facultyId)!;
      faculty.totalClasses++;
      
      if (record.isLate) {
        faculty.lateSubmissions++;
        const [sH, sM] = (record.scheduledTime || '09:00').split(':').map(Number);
        const [subH, subM] = (record.submittedTime || '09:00').split(':').map(Number);
        const minutesLate = (subH * 60 + subM) - (sH * 60 + sM);
        faculty.totalSubmissionMinutes += Math.max(0, minutesLate);
      } else {
        faculty.onTimeSubmissions++;
      }
    });

    return Array.from(facultyMap.values()).map(f => ({
      facultyId: f.id,
      facultyName: f.name,
      dept: f.dept,
      totalClasses: f.totalClasses,
      classesAttended: f.totalClasses,
      onTimeSubmissions: f.onTimeSubmissions,
      lateSubmissions: f.lateSubmissions,
      punctualityPercentage: f.totalClasses === 0 ? 0 : Math.round((f.onTimeSubmissions / f.totalClasses) * 100),
      averageSubmissionMinutes: f.totalClasses === 0 ? 0 : Math.round(f.totalSubmissionMinutes / f.lateSubmissions) || 0,
      lastActivityDate: attendanceRecords
        .filter(r => r.facultyId === f.id)
        .sort((a, b) => new Date(b.submittedAt || '').getTime() - new Date(a.submittedAt || '').getTime())[0]?.submittedAt
    }));
  }, [attendanceRecords]);

  // Department-wise analytics
  const deptAnalytics = useMemo(() => {
    const deptMap = new Map<string, {
      dept: string;
      totalClasses: number;
      onTimeSubmissions: number;
      lateSubmissions: number;
    }>();

    facultyAnalytics.forEach(faculty => {
      if (!deptMap.has(faculty.dept)) {
        deptMap.set(faculty.dept, {
          dept: faculty.dept,
          totalClasses: 0,
          onTimeSubmissions: 0,
          lateSubmissions: 0
        });
      }

      const dept = deptMap.get(faculty.dept)!;
      dept.totalClasses += faculty.totalClasses;
      dept.onTimeSubmissions += faculty.onTimeSubmissions;
      dept.lateSubmissions += faculty.lateSubmissions;
    });

    return Array.from(deptMap.values()).map(d => ({
      name: d.dept,
      onTime: d.onTimeSubmissions,
      late: d.lateSubmissions,
      punctuality: d.totalClasses === 0 ? 0 : Math.round((d.onTimeSubmissions / d.totalClasses) * 100)
    }));
  }, [facultyAnalytics]);

  // Punctuality distribution
  const punctualityDistribution = useMemo(() => {
    return [
      {
        name: '95-100% On-Time',
        value: facultyAnalytics.filter(f => f.punctualityPercentage >= 95).length,
        fill: '#10b981'
      },
      {
        name: '85-94% On-Time',
        value: facultyAnalytics.filter(f => f.punctualityPercentage >= 85 && f.punctualityPercentage < 95).length,
        fill: '#3b82f6'
      },
      {
        name: '75-84% On-Time',
        value: facultyAnalytics.filter(f => f.punctualityPercentage >= 75 && f.punctualityPercentage < 85).length,
        fill: '#f59e0b'
      },
      {
        name: 'Below 75% On-Time',
        value: facultyAnalytics.filter(f => f.punctualityPercentage < 75).length,
        fill: '#f43f5e'
      }
    ];
  }, [facultyAnalytics]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#f43f5e'];

  const downloadAnalytics = () => {
    const headers = ['Faculty Name', 'Department', 'Total Classes', 'On-Time', 'Late', 'Punctuality %', 'Avg Late (min)'];
    const rows = facultyAnalytics.map(f => [
      f.facultyName,
      f.dept,
      f.totalClasses,
      f.onTimeSubmissions,
      f.lateSubmissions,
      f.punctualityPercentage,
      f.averageSubmissionMinutes
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `faculty-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-8 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-xl p-12 text-center max-w-md">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 font-bold">Only administrators can view faculty analytics.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white">
                <BarChart3 size={28} />
              </div>
              <div>
                <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Faculty Analytics</h1>
                <p className="text-gray-500 font-bold uppercase tracking-wider mt-1">Attendance & Punctuality Dashboard</p>
              </div>
            </div>
            <button
              onClick={downloadAnalytics}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-black text-sm hover:bg-blue-700 transition-all shadow-lg"
            >
              <Download size={18} />
              Download Report
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Total Faculty</p>
                <p className="text-3xl font-black text-gray-900">{facultyAnalytics.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                <Users size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Total Classes</p>
                <p className="text-3xl font-black text-gray-900">{attendanceRecords.length}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                <CheckCircle size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">On-Time Submissions</p>
                <p className="text-3xl font-black text-emerald-600">
                  {attendanceRecords.filter(r => !r.isLate).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                <Clock size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Late Submissions</p>
                <p className="text-3xl font-black text-red-600">
                  {attendanceRecords.filter(r => r.isLate).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
                <AlertCircle size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
          {/* Department-wise Punctuality */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-center gap-3 mb-8">
              <BarChart3 size={24} className="text-blue-600" />
              <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Department Punctuality</h2>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={deptAnalytics}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 900, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fontWeight: 900, fill: '#64748b' }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Legend />
                <Bar dataKey="onTime" name="On-Time" fill="#10b981" radius={[12, 12, 0, 0]} />
                <Bar dataKey="late" name="Late" fill="#f43f5e" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Punctuality Distribution */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-center gap-3 mb-8">
              <Target size={24} className="text-purple-600" />
              <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Faculty Distribution</h2>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={punctualityDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {punctualityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Faculty Details Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <Activity size={24} className="text-blue-600" />
              <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Faculty Details</h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest">Faculty Name</th>
                  <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest">Department</th>
                  <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Total Classes</th>
                  <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest text-center">On-Time</th>
                  <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Late</th>
                  <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Punctuality %</th>
                  <th className="p-6 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Avg Late (min)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {facultyAnalytics.map((faculty, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="p-6">
                      <p className="font-black text-gray-900">{faculty.facultyName}</p>
                    </td>
                    <td className="p-6">
                      <span className="px-3 py-1.5 bg-blue-100 text-blue-700 text-xs font-black rounded-full">
                        {faculty.dept}
                      </span>
                    </td>
                    <td className="p-6 text-center">
                      <p className="text-lg font-black text-gray-900">{faculty.totalClasses}</p>
                    </td>
                    <td className="p-6 text-center">
                      <p className="text-lg font-black text-emerald-600">{faculty.onTimeSubmissions}</p>
                    </td>
                    <td className="p-6 text-center">
                      <p className="text-lg font-black text-red-600">{faculty.lateSubmissions}</p>
                    </td>
                    <td className="p-6 text-center">
                      <div className="flex items-center justify-center">
                        <div className={`text-lg font-black ${
                          faculty.punctualityPercentage >= 90 ? 'text-emerald-600' :
                          faculty.punctualityPercentage >= 75 ? 'text-amber-600' :
                          'text-red-600'
                        }`}>
                          {faculty.punctualityPercentage}%
                        </div>
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      <p className="font-black text-gray-900">{faculty.averageSubmissionMinutes}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {facultyAnalytics.length === 0 && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-12 text-center">
            <AlertCircle size={48} className="text-amber-500 mx-auto mb-4" />
            <h3 className="text-lg font-black text-gray-800 mb-2">No Faculty Analytics Yet</h3>
            <p className="text-gray-600 font-bold">Faculty attendance records will appear here once they submit attendance.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FacultyAnalyticsPage;
