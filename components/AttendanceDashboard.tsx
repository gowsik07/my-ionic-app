import React, { useState, useMemo, useEffect } from 'react';
import { Student, User, AttendanceStatus } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, Legend, LineChart, Line, AreaChart, Area, PieChart, Pie
} from 'recharts';
import { 
  CheckCircle, XCircle, Timer, Search, UserCheck, 
  Activity, TrendingUp, RefreshCw, Filter, Phone, 
  ArrowLeft, Bell, X, BrainCircuit, Loader2,
  Database, PhoneCall, Zap, Download, PieChart as PieIcon,
  BarChart3, CalendarDays, AlertTriangle
} from 'lucide-react';
import { askComplexIntelligence } from '../services/geminiService';
import { syncAttendance, exportAttendance } from '../services/adminService';

const DEPARTMENTS = ['CSE', 'IT', 'AI&DS', 'MECH', 'CIVIL'] as const;
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

interface AttendanceDashboardProps {
  user: User;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
}

async function fetchStudents(): Promise<Student[]> {
  // TODO: Replace with your real API call, e.g. fetch('/api/students').then(res => res.json())
  return []; // Return updated students array
}

const AttendanceDashboard: React.FC<AttendanceDashboardProps> = ({ user, students, setStudents }) => {
  const [activeAdminTab, setActiveAdminTab] = useState<'OVERVIEW' | 'PERIOD PATTERNS' | 'COMPARE' | 'RISK LIST'>('OVERVIEW');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDay, setSelectedDay] = useState(DAYS[0]);
  const [selectedPeriod, setSelectedPeriod] = useState(1);
  const [tempAttendance, setTempAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle'|'syncing'|'success'|'error'>('idle');
  const [selectedCensusDept, setSelectedCensusDept] = useState<string | null>(null);
  const [selectedTrendDept, setSelectedTrendDept] = useState<string | null>(null);
  const [showSmartAlerts, setShowSmartAlerts] = useState(false);
  const [alertsData, setAlertsData] = useState<any[]>([]);

  const isAdmin = user.role === 'admin' || user.role === 'super_admin';
  const isHOD = user.role === 'faculty' && user.name.toLowerCase().includes('hod');
  const facultyDept = user.dept;
  
  // Department filtering based on role
  const visibleDepartments = useMemo(() => {
    if (isAdmin) return DEPARTMENTS;
    if (isHOD) return [facultyDept] as const;
    return [];
  }, [isAdmin, isHOD, facultyDept]);

  const [selectedDeptKey, setSelectedDeptKey] = useState<string | null>(
    isAdmin ? null : (isHOD ? facultyDept : null)
  );

  // Mock 7-Day Trend Data Generation
  const trendData = useMemo(() => {
    return [
      { day: 'Day 1', present: 85, absent: 10, late: 5 },
      { day: 'Day 2', present: 88, absent: 8, late: 4 },
      { day: 'Day 3', present: 82, absent: 12, late: 6 },
      { day: 'Day 4', present: 90, absent: 7, late: 3 },
      { day: 'Day 5', present: 86, absent: 9, late: 5 },
      { day: 'Day 6', present: 84, absent: 11, late: 5 },
      { day: 'Day 7', present: 89, absent: 8, late: 3 },
    ];
  }, []);

  const handleTempStatus = (studentId: string, status: AttendanceStatus) => {
    setTempAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const saveAttendance = () => {
    if (Object.keys(tempAttendance).length === 0) {
      setSyncStatus('error');
      setSyncMessage('No changes detected. Mark attendance before synchronizing.');
      setTimeout(() => { setSyncMessage(null); setSyncStatus('idle'); }, 2800);
      return;
    }

    // Apply the attendance changes locally first and capture changed records
    const updatedStudents = students.map(s => {
      if (tempAttendance[s.id] !== undefined) {
        const newWeekly = { ...s.weeklyAttendance };
        const dayKey = selectedDay === 'MON' ? 'Mon' : (selectedDay === 'TUE' ? 'Tue' : (selectedDay === 'WED' ? 'Wed' : (selectedDay === 'THU' ? 'Thu' : 'Fri')));
        const newDayAttendance = [...newWeekly[dayKey]];
        newDayAttendance[selectedPeriod - 1] = tempAttendance[s.id];
        newWeekly[dayKey] = newDayAttendance;

        const allMarkedValues = Object.values(newWeekly).flat().filter(v => v !== undefined);
        const presentCount = allMarkedValues.filter(v => v === 1 || v === 2).length;
        const newPct = allMarkedValues.length === 0 ? 0 : (presentCount / allMarkedValues.length) * 100;

        return { 
          ...s, 
          weeklyAttendance: newWeekly,
          attendancePercentage: newPct,
          riskLevel: newPct < 50 && allMarkedValues.length > 10 ? 'Critical' : (newPct < 75 && allMarkedValues.length > 10 ? 'Warning' : 'Normal')
        };
      }
      return s;
    });

    setStudents(updatedStudents);
    const changed = updatedStudents.filter(s => Object.keys(tempAttendance).includes(s.id));
    setTempAttendance({});

    const payload = {
      meta: { day: selectedDay, period: selectedPeriod, by: user.username || user.name, ts: new Date().toISOString() },
      changed
    };

    setSyncStatus('syncing');
    setSyncMessage('Synchronizing to Admin Portal...');
    syncAttendance(payload).then(() => {
      setSyncStatus('success');
      setSyncMessage(`Synchronized for ${selectedDay}, Period ${selectedPeriod}`);
    }).catch(() => {
      setSyncStatus('error');
      setSyncMessage('Sync failed — saved locally for admin retrieval.');
    }).finally(() => {
      setTimeout(() => { setSyncMessage(null); setSyncStatus('idle'); }, 3200);
    });
  };

  const handleExport = () => {
    const payload = { meta: { day: selectedDay, period: selectedPeriod, ts: new Date().toISOString(), by: user.username || user.name }, students };
    exportAttendance(payload);
    setSyncStatus('success');
    setSyncMessage('Exported attendance JSON');
    setTimeout(() => { setSyncMessage(null); setSyncStatus('idle'); }, 2500);
  };

  const handleDeepIntelligence = async () => {
    if (!aiPrompt.trim()) return;
    setIsThinking(true);
    setAiResponse(null);
    try {
      const response = await askComplexIntelligence(aiPrompt, { stats: deptStats, userRole: user.role, currentDay: selectedDay });
      setAiResponse(response);
    } catch (e) {
      setAiResponse("Intelligence Engine experienced an error. Please verify API configuration.");
    } finally {
      setIsThinking(false);
    }
  };

  const deptStats = useMemo(() => {
    return visibleDepartments.map(dept => {
      const deptStudents = students.filter(s => s.dept === dept);
      const dayKey = selectedDay === 'MON' ? 'Mon' : (selectedDay === 'TUE' ? 'Tue' : (selectedDay === 'WED' ? 'Wed' : (selectedDay === 'THU' ? 'Thu' : 'Fri')));
      
      const presentCount = deptStudents.filter(s => {
        const marks = s.weeklyAttendance[dayKey].filter(v => v !== undefined);
        return marks.length > 0 && marks.some(v => v === 1 || v === 2);
      }).length;

      const absentCount = deptStudents.filter(s => {
        const marks = s.weeklyAttendance[dayKey].filter(v => v !== undefined);
        return marks.length > 0 && marks.every(v => v === 0);
      }).length;

      const lateCount = deptStudents.filter(s => {
        const marks = s.weeklyAttendance[dayKey].filter(v => v !== undefined);
        return marks.some(v => v === 2);
      }).length;

      const avg = deptStudents.length === 0 ? 0 : deptStudents.reduce((acc, s) => acc + s.attendancePercentage, 0) / deptStudents.length;

      return {
        name: dept,
        percentage: Math.round(avg),
        present: presentCount,
        absent: absentCount,
        late: lateCount,
        total: deptStudents.length
      };
    });
  }, [students, selectedDay, visibleDepartments]);

  const censusData = useMemo(() => {
    const totalPresent = deptStats.reduce((acc, d) => acc + d.present, 0);
    const totalAbsent = deptStats.reduce((acc, d) => acc + d.absent, 0);
    return [
      { name: 'Present', value: totalPresent, color: '#10b981' },
      { name: 'Absent', value: totalAbsent, color: '#f43f5e' }
    ];
  }, [deptStats]);

  const filteredDrilldownStudents = useMemo(() => {
    if (!selectedDeptKey || !visibleDepartments.includes(selectedDeptKey)) return [];
    const dayKey = selectedDay === 'MON' ? 'Mon' : (selectedDay === 'TUE' ? 'Tue' : (selectedDay === 'WED' ? 'Wed' : (selectedDay === 'THU' ? 'Thu' : 'Fri')));
    return students.filter(s => {
      const marks = s.weeklyAttendance[dayKey];
      const isProblematic = marks.some(v => v === 0 || v === 2);
      
      return s.dept === selectedDeptKey && 
             (isAdmin ? isProblematic : true) && 
             (s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.regNo.toLowerCase().includes(searchQuery.toLowerCase()));
    });
  }, [students, selectedDeptKey, searchQuery, selectedDay, isAdmin, visibleDepartments]);

  const renderOverview = () => (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {deptStats.map((dept) => (
          <button 
            key={dept.name}
            onClick={() => setSelectedDeptKey(dept.name)}
            className={`bg-white p-10 rounded-[2.5rem] border-2 transition-all text-left relative group ${selectedDeptKey === dept.name ? 'border-blue-500 ring-8 ring-blue-50' : 'border-transparent shadow-sm hover:border-blue-100 hover:shadow-xl'}`}
          >
            <div className="flex justify-between items-center mb-8">
              <span className="text-sm font-black text-gray-900 uppercase tracking-tighter">{dept.name}</span>
              <div className={`w-3 h-3 rounded-full ${dept.percentage > 85 ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]' : 'bg-red-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]'}`}></div>
            </div>
            <div className="flex flex-col mb-8">
              <span className="text-6xl font-black text-gray-900 tracking-tighter leading-none">{dept.percentage}%</span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mt-3">Domain Engagement</span>
            </div>
            <div className="flex gap-4 mb-8">
              <div className="flex flex-col">
                <span className="text-xs font-black text-emerald-600 leading-none">{dept.present}</span>
                <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-1">Pres.</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black text-red-500 leading-none">{dept.absent}</span>
                <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-1">Abs.</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black text-amber-500 leading-none">{dept.late}</span>
                <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-1">Late</span>
              </div>
            </div>
            <div className="h-2 bg-gray-50 rounded-full overflow-hidden shadow-inner">
               <div className="h-full bg-blue-600 transition-all duration-1000" style={{ width: `${dept.percentage}%` }}></div>
            </div>
          </button>
        ))}
      </div>

      {isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* 7-Day Operational Trend REMOVED */}
          {/* <div className="lg:col-span-8 bg-white p-12 rounded-[4rem] shadow-sm border border-gray-100">
             ...7-Day Operational Trend block...
          </div> */}
        </div>
      )}
    </div>
  );

  const periodPatternData = useMemo(() => {
    const patterns: Record<number, { period: number; present: number; absent: number; late: number; total: number }> = {};
    for (let p = 1; p <= 8; p++) {
      patterns[p] = { period: p, present: 0, absent: 0, late: 0, total: 0 };
    }
    
    const visibleStudents = students.filter(s => visibleDepartments.includes(s.dept));
    visibleStudents.forEach(s => {
      Object.values(s.weeklyAttendance).forEach((dayMarks: AttendanceStatus[]) => {
        dayMarks.forEach((mark, idx) => {
          if (mark !== undefined) {
            patterns[idx + 1].total++;
            if (mark === 1) patterns[idx + 1].present++;
            else if (mark === 0) patterns[idx + 1].absent++;
            else if (mark === 2) patterns[idx + 1].late++;
          }
        });
      });
    });
    return Object.values(patterns);
  }, [students, visibleDepartments]);

  const periodPatternDeptData = useMemo(() => {
    // For each department, calculate period-wise present/absent/late
    return visibleDepartments.map(dept => {
      const deptStudents = students.filter(s => s.dept === dept);
      const patterns = PERIODS.map(period => {
        let present = 0, absent = 0, late = 0, total = 0;
        deptStudents.forEach(s => {
          Object.values(s.weeklyAttendance).forEach(dayMarks => {
            const mark = dayMarks[period - 1];
            if (mark !== undefined) {
              total++;
              if (mark === 1) present++;
              else if (mark === 0) absent++;
              else if (mark === 2) late++;
            }
          });
        });
        return { period, present, absent, late, total };
      });
      return { dept, patterns };
    });
  }, [students, visibleDepartments]);

  const renderPeriodPatterns = () => (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white p-12 rounded-[4rem] shadow-sm border border-gray-100">
          <div className="flex items-center gap-5 mb-12">
            <BarChart3 size={24} className="text-blue-600" />
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Period-Wise Attendance Pattern</h3>
          </div>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={periodPatternData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 900, fill: '#64748b' }} label={{ value: 'Period', position: 'insideBottomRight', offset: -5 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 900, fill: '#64748b' }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '2rem', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)' }} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '30px', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase' }} />
                <Bar dataKey="present" name="Present" fill="#10b981" radius={[12, 12, 0, 0]} />
                <Bar dataKey="absent" name="Absent" fill="#f43f5e" radius={[12, 12, 0, 0]} />
                <Bar dataKey="late" name="Late" fill="#f59e0b" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-12 rounded-[4rem] shadow-sm border border-gray-100">
          <div className="flex items-center gap-5 mb-8">
            <Activity size={24} className="text-blue-600" />
            <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Peak Hours</h3>
          </div>
          <div className="space-y-4">
            {periodPatternData.map((p, idx) => {
              const total = p.total || 1;
              const presentPct = Math.round((p.present / total) * 100);
              return (
                <div key={p.period} className="p-6 bg-gradient-to-r from-gray-50 to-transparent rounded-2xl border border-gray-100 hover:border-blue-200 transition-all">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Period {p.period}</span>
                    <span className="text-lg font-black text-gray-900">{presentPct}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all" style={{ width: `${presentPct}%` }}></div>
                  </div>
                  <div className="flex gap-4 mt-3 text-[10px] font-black text-gray-400 uppercase">
                    <span>P: {p.present}</span><span>A: {p.absent}</span><span>L: {p.late}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Department-wise Period Patterns */}
      <div className="bg-white p-12 rounded-[4rem] shadow-sm border border-gray-100">
        <div className="flex items-center gap-5 mb-8">
          <BarChart3 size={24} className="text-blue-600" />
          <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">{isAdmin ? 'All Departments' : visibleDepartments.join(', ')} - Period Patterns</h3>
        </div>
        <div className="space-y-12">
          {periodPatternDeptData.map(deptObj => (
            <div key={deptObj.dept}>
              <h4 className="text-base font-black text-gray-700 mb-4">{deptObj.dept}</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptObj.patterns} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 900, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 900, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 20px -5px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase' }} />
                  <Bar dataKey="present" name="Present" fill="#10b981" radius={[12, 12, 0, 0]} />
                  <Bar dataKey="absent" name="Absent" fill="#f43f5e" radius={[12, 12, 0, 0]} />
                  <Bar dataKey="late" name="Late" fill="#f59e0b" radius={[12, 12, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const deptComparisonData = useMemo(() => {
    return visibleDepartments.map(dept => {
      const deptStudents = students.filter(s => s.dept === dept);
      const allMarks = deptStudents.flatMap(s => Object.values(s.weeklyAttendance).flat()).filter(v => v !== undefined);
      const present = allMarks.filter(v => v === 1 || v === 2).length;
      const absent = allMarks.filter(v => v === 0).length;
      const late = allMarks.filter(v => v === 2).length;
      const total = allMarks.length || 1;
      const avgPct = Math.round((present / total) * 100);
      const criticalCount = deptStudents.filter(s => s.riskLevel === 'Critical').length;
      const warningCount = deptStudents.filter(s => s.riskLevel === 'Warning').length;
      return { dept, present, absent, late, total, avgPct, criticalCount, warningCount, studentCount: deptStudents.length };
    });
  }, [students, visibleDepartments]);

  const renderCompare = () => (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="bg-white p-12 rounded-[4rem] shadow-sm border border-gray-100">
        <div className="flex items-center gap-5 mb-12">
          <TrendingUp size={24} className="text-blue-600" />
          <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Department Comparative Analysis</h3>
        </div>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={deptComparisonData} margin={{ top: 5, right: 30, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="dept" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 900, fill: '#64748b' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 900, fill: '#64748b' }} label={{ value: 'Attendance %', angle: -90, position: 'insideLeft' }} />
              <Tooltip contentStyle={{ borderRadius: '2rem', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)' }} />
              <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '30px', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase' }} />
              <Line type="monotone" dataKey="avgPct" name="Avg %" stroke="#3b82f6" strokeWidth={4} dot={{ r: 6 }} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        {deptComparisonData.map(d => (
          <div key={d.dept} className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all">
            <div className="flex justify-between items-start mb-8">
              <div className="text-3xl font-black text-gray-900">{d.dept}</div>
              <div className={`text-lg font-black ${d.avgPct >= 80 ? 'text-emerald-600' : d.avgPct >= 70 ? 'text-amber-600' : 'text-red-600'}`}>{d.avgPct}%</div>
            </div>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase"><span>Students</span><span>{d.studentCount}</span></div>
              <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase"><span>Present</span><span className="text-emerald-600">{d.present}</span></div>
              <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase"><span>Absent</span><span className="text-red-600">{d.absent}</span></div>
              <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase"><span>Late</span><span className="text-amber-600">{d.late}</span></div>
            </div>
            <div className="pt-6 border-t border-gray-50 space-y-3">
              {d.criticalCount > 0 && <div className="text-[10px] px-3 py-2 bg-red-50 text-red-600 rounded-lg font-black uppercase tracking-widest">🔴 Critical: {d.criticalCount}</div>}
              {d.warningCount > 0 && <div className="text-[10px] px-3 py-2 bg-amber-50 text-amber-600 rounded-lg font-black uppercase tracking-widest">🟡 Warning: {d.warningCount}</div>}
              {d.criticalCount === 0 && d.warningCount === 0 && <div className="text-[10px] px-3 py-2 bg-emerald-50 text-emerald-600 rounded-lg font-black uppercase tracking-widest">✓ All Clear</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const riskListData = useMemo(() => {
    const riskStudents = students.filter(s => s.riskLevel !== 'Normal' && visibleDepartments.includes(s.dept)).sort((a, b) => {
      const orderMap = { 'Critical': 0, 'Warning': 1, 'Normal': 2 };
      return orderMap[a.riskLevel] - orderMap[b.riskLevel];
    });
    return riskStudents;
  }, [students, visibleDepartments]);

  const renderRiskList = () => (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="bg-white rounded-[4rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-12 bg-gradient-to-r from-gray-50 to-transparent border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-red-100 rounded-[1.5rem] flex items-center justify-center text-red-600"><AlertTriangle size={28} /></div>
              <div>
                <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Risk Watchlist</h3>
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mt-2">{riskListData.length} Students at risk {isAdmin ? 'across all departments' : `in ${visibleDepartments.join(', ')}`}</p>
              </div>
            </div>
            <div className="text-5xl font-black text-red-600">{riskListData.length}</div>
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-50 bg-gray-50/20">
                <th className="p-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] w-1/3">STUDENT INFO</th>
                <th className="p-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center w-1/5">RISK LEVEL</th>
                <th className="p-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center w-1/6">ATTENDANCE</th>
                <th className="p-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center w-1/6">LATE COUNT</th>
                <th className="p-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-right w-1/6">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {riskListData.map((s) => (
                <tr key={s.id} className={`hover:bg-red-50/5 transition-colors group ${s.riskLevel === 'Critical' ? 'bg-red-50/10' : 'bg-amber-50/5'}`}>
                  <td className="p-8">
                    <div>
                      <p className="font-black text-gray-900 uppercase text-sm tracking-tighter leading-none">{s.name}</p>
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">{s.regNo} | {s.dept} | {s.section}</p>
                    </div>
                  </td>
                  <td className="p-8 text-center">
                    <span className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      s.riskLevel === 'Critical' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                    }`}>
                      {s.riskLevel}
                    </span>
                  </td>
                  <td className="p-8 text-center">
                    <div className="text-2xl font-black text-gray-900">{Math.round(s.attendancePercentage)}%</div>
                    <p className="text-[9px] text-gray-400 font-black uppercase mt-1">Percentage</p>
                  </td>
                  <td className="p-8 text-center">
                    <div className="text-2xl font-black text-amber-600">{s.continuousLateCount}</div>
                  </td>
                  <td className="p-8 text-right">
                    <button className="px-8 py-4 bg-white border-2 border-gray-50 text-gray-900 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-sm flex items-center gap-3 ml-auto active:scale-95">
                      <PhoneCall size={18} /> ALERT
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {riskListData.length === 0 && (
          <div className="p-16 text-center">
            <CheckCircle size={48} className="text-emerald-500 mx-auto mb-4" />
            <p className="text-lg font-black text-gray-600 uppercase">All Students Clear</p>
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest mt-2">No students in warning or critical status</p>
          </div>
        )}
      </div>
    </div>
  );

  const generateSmartAlerts = () => {
    if (!selectedDeptKey) return;
    
    const dayKey = selectedDay === 'MON' ? 'Mon' : (selectedDay === 'TUE' ? 'Tue' : (selectedDay === 'WED' ? 'Wed' : (selectedDay === 'THU' ? 'Thu' : 'Fri')));
    
    const alerts = filteredDrilldownStudents
      .filter(s => {
        const marks = s.weeklyAttendance[dayKey];
        return marks.some(v => v === 0 || v === 2);
      })
      .map(s => {
        const marks = s.weeklyAttendance[dayKey];
        const isFullAbsent = marks.filter(v => v !== undefined).every(v => v === 0);
        const lateCount = marks.filter(v => v === 2).length;
        
        return {
          id: s.id,
          name: s.name,
          regNo: s.regNo,
          dept: s.dept,
          section: s.section,
          type: isFullAbsent ? 'FULL_ABSENT' : 'LATE_COMER',
          lateCount,
          attendancePercentage: Math.round(s.attendancePercentage),
          contact: s.contact || 'N/A',
          parentContact: s.parentContact || 'N/A'
        };
      });
    
    setAlertsData(alerts);
    setShowSmartAlerts(true);
  };

  const renderDrilldown = () => {
    const dayKey = selectedDay === 'MON' ? 'Mon' : (selectedDay === 'TUE' ? 'Tue' : (selectedDay === 'WED' ? 'Wed' : (selectedDay === 'THU' ? 'Thu' : 'Fri')));
    return (
      <div className="bg-white rounded-[4rem] shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
        {/* Drilldown Header Block */}
        <div className="p-12 border-b border-gray-50 flex flex-col gap-10 bg-blue-50/10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-blue-100">
                <UserCheck size={32} />
              </div>
              <div>
                 <div className="flex items-center gap-4">
                    <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none">
                      ABSENTEES IN {selectedDeptKey}
                    </h3>
                    <button 
                      onClick={() => setSelectedDeptKey(null)} 
                      className="text-[11px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center gap-2"
                    >
                      <ArrowLeft size={14}/> CLOSE VIEW
                    </button>
                 </div>
                 <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.3em] mt-3">
                   LISTING FULL DAY & PARTIAL ABSENTEES FOR {selectedDay}
                 </p>
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-4 w-full lg:w-auto">
               <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm w-full lg:w-auto overflow-x-auto no-scrollbar">
                {DAYS.map(day => (
                  <button 
                    key={day} 
                    onClick={() => { setSelectedDay(day); setTempAttendance({}); }} 
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedDay === day ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-blue-600'}`}
                  >
                    {day}
                  </button>
                ))}
              </div>
              <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm w-full lg:w-auto overflow-x-auto no-scrollbar">
                {PERIODS.map(p => (
                  <button 
                    key={p} 
                    onClick={() => { setSelectedPeriod(p); setTempAttendance({}); }} 
                    className={`w-10 h-10 rounded-xl text-[11px] font-black uppercase flex items-center justify-center transition-all ${selectedPeriod === p ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-blue-600'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="relative w-full md:w-[480px]">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
              <input 
                type="text" 
                placeholder="SEARCH REGISTRY..." 
                className="w-full pl-16 pr-8 py-5 rounded-[1.8rem] bg-white border border-gray-100 outline-none focus:ring-4 focus:ring-blue-500/10 text-xs font-black uppercase tracking-widest placeholder:text-gray-300 shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {!isAdmin && (
              <button 
                onClick={saveAttendance} 
                className="w-full md:w-auto px-12 py-5 bg-[#0a0f18] text-white rounded-[1.8rem] font-black uppercase tracking-[0.25em] text-[11px] shadow-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-4 active:scale-95"
              >
                <Database size={20} /> COMMIT PERIOD DATA
              </button>
            )}

            {!isAdmin && (
              <button onClick={handleExport} className="w-full md:w-auto px-8 py-4 border border-gray-100 bg-white text-gray-800 rounded-[1.8rem] font-black uppercase tracking-[0.25em] text-[11px] shadow-sm hover:shadow-md transition-all">
                <Download size={16} /> EXPORT JSON
              </button>
            )}
            
            {isAdmin && (
              <div className="flex gap-4">
                 <button 
                   onClick={generateSmartAlerts}
                   className="flex items-center gap-3 px-8 py-4 bg-purple-600 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-[10px] shadow-lg shadow-purple-100 hover:bg-purple-700 transition-all active:scale-95"
                 >
                    <Bell size={18}/> SMART ALERTS
                 </button>
                 <button className="flex items-center gap-3 px-8 py-4 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-[1.5rem] font-black uppercase tracking-widest text-[10px] hover:bg-emerald-100 transition-all">
                    <Download size={18}/> EXPORT
                 </button>
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-50 bg-gray-50/20">
                <th className="p-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] w-1/4">STUDENT DETAILS</th>
                <th className="p-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center w-1/6">STATUS</th>
                <th className="p-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center w-1/3">PERIOD BREAKDOWN (1-8)</th>
                <th className="p-8 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-right w-1/4">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredDrilldownStudents.map((s) => {
                const marks = s.weeklyAttendance[dayKey];
                const isFullAbsent = marks.filter(v => v !== undefined).length > 0 && marks.filter(v => v !== undefined).every(v => v === 0);
                const isPartialAbsent = marks.filter(v => v !== undefined).length > 0 && marks.some(v => v === 0) && marks.some(v => v === 1 || v === 2);
                const isLate = marks.some(v => v === 2);

                return (
                  <tr key={s.id} className="hover:bg-blue-50/5 transition-colors group">
                    <td className="p-8">
                      <div>
                        <p className="font-black text-gray-900 uppercase text-lg tracking-tighter leading-none group-hover:text-blue-600 transition-colors">{s.name}</p>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-3">{s.regNo} | {s.section}</p>
                      </div>
                    </td>
                    <td className="p-8 text-center">
                       <div className="flex flex-col items-center gap-2">
                          {isFullAbsent ? (
                            <span className="px-6 py-2.5 bg-red-100 text-red-600 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">ABSENT</span>
                          ) : isPartialAbsent || isLate ? (
                            <span className="px-6 py-2.5 bg-amber-100 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">PARTIAL</span>
                          ) : (
                            <span className="px-6 py-2.5 bg-emerald-100 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">PRESENT</span>
                          )}
                       </div>
                    </td>
                    <td className="p-8">
                      <div className="flex justify-center gap-3">
                        {marks.map((val, idx) => (
                          <div 
                             key={idx} 
                             className={`w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-black uppercase border-2 transition-all ${
                               val === undefined ? 'bg-transparent border-gray-50 text-gray-200' :
                               val === 0 ? 'bg-red-50 border-red-100 text-red-600 shadow-inner' :
                               val === 2 ? 'bg-amber-50 border-amber-100 text-amber-600 shadow-inner' :
                               'bg-emerald-50 border-emerald-100 text-emerald-600 shadow-inner'
                             } ${idx + 1 === selectedPeriod && !isAdmin ? 'ring-4 ring-blue-500/20 ring-offset-0 border-blue-500' : ''}`}
                          >
                             {val === undefined ? (idx + 1) : (val === 0 ? (idx + 1) : (val === 2 ? 'L' : 'P'))}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-8 text-right">
                       {isAdmin ? (
                          <button className="px-8 py-4 bg-white border-2 border-gray-50 text-gray-900 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-sm flex items-center gap-3 ml-auto active:scale-95">
                             <PhoneCall size={18} /> CALL PARENT
                          </button>
                       ) : (
                          <div className="flex justify-end gap-3">
                             <button 
                                onClick={() => handleTempStatus(s.id, 1)} 
                                className={`p-4 rounded-[1.5rem] transition-all border-2 ${tempAttendance[s.id] === 1 ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl shadow-emerald-100' : 'bg-gray-50 border-gray-50 text-gray-300 hover:text-emerald-500 hover:border-emerald-100'}`}
                             >
                                <CheckCircle size={22}/>
                             </button>
                             <button 
                                onClick={() => handleTempStatus(s.id, 0)} 
                                className={`p-4 rounded-[1.5rem] transition-all border-2 ${tempAttendance[s.id] === 0 ? 'bg-red-600 border-red-600 text-white shadow-xl shadow-red-100' : 'bg-gray-50 border-gray-50 text-gray-300 hover:text-red-500 hover:border-red-100'}`}
                             >
                                <XCircle size={22}/>
                             </button>
                             <button 
                                onClick={() => handleTempStatus(s.id, 2)} 
                                className={`p-4 rounded-[1.5rem] transition-all border-2 ${tempAttendance[s.id] === 2 ? 'bg-amber-500 border-amber-500 text-white shadow-xl shadow-amber-100' : 'bg-gray-50 border-gray-50 text-gray-300 hover:text-amber-500 hover:border-amber-100'}`}
                             >
                                <Timer size={22}/>
                             </button>
                          </div>
                       )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24">
      {syncMessage && (
        <div className={`w-full p-4 rounded-lg text-sm font-black ${syncStatus === 'success' ? 'bg-emerald-50 text-emerald-600' : syncStatus === 'syncing' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'}`}>
          {syncMessage}
        </div>
      )}

      {/* Smart Alerts Modal */}
      {showSmartAlerts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/70 backdrop-blur-2xl p-6 animate-in fade-in duration-300">
           <div className="bg-white rounded-[4rem] w-full max-w-5xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col border border-white/20">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-12 flex justify-between items-center text-white shrink-0 shadow-2xl">
                 <div className="flex items-center gap-8">
                    <div className="p-6 bg-white/10 rounded-[2rem] backdrop-blur-sm"><Bell size={44} /></div>
                    <div>
                       <h3 className="text-4xl font-black uppercase tracking-tighter leading-none">Smart Alerts</h3>
                       <p className="text-[11px] text-white/70 font-black uppercase tracking-[0.5em] mt-5">{selectedDeptKey} Department • {selectedDay}</p>
                    </div>
                 </div>
                 <button onClick={() => setShowSmartAlerts(false)} className="p-8 bg-white/10 hover:bg-white/20 rounded-[2.5rem] transition-all"><X size={36}/></button>
              </div>

              <div className="flex-1 overflow-y-auto p-12 bg-gray-50/50 space-y-6">
                 {alertsData.length === 0 ? (
                   <div className="text-center py-20">
                      <CheckCircle size={64} className="text-emerald-500 mx-auto mb-6" />
                      <h4 className="text-2xl font-black text-gray-900 uppercase">No Alerts</h4>
                      <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest mt-3">All students are present & on time</p>
                   </div>
                 ) : (
                   alertsData.map((alert, idx) => (
                     <div 
                       key={alert.id} 
                       className={`p-8 rounded-[2.5rem] border-2 transition-all ${
                         alert.type === 'FULL_ABSENT' 
                           ? 'bg-red-50 border-red-200' 
                           : 'bg-amber-50 border-amber-200'
                       }`}
                     >
                       <div className="flex justify-between items-start mb-6">
                         <div className="flex-1">
                           <div className="flex items-center gap-4 mb-2">
                             <h4 className="text-xl font-black text-gray-900 uppercase">{alert.name}</h4>
                             <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                               alert.type === 'FULL_ABSENT' 
                                 ? 'bg-red-100 text-red-600' 
                                 : 'bg-amber-100 text-amber-600'
                             }`}>
                               {alert.type === 'FULL_ABSENT' ? '🔴 ABSENT' : '🟡 LATE COMER'}
                             </span>
                           </div>
                           <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{alert.regNo} | {alert.section} | {alert.dept}</p>
                         </div>
                         <div className="text-right">n
                           <div className="text-3xl font-black text-gray-900">{alert.attendancePercentage}%</div>
                           <p className="text-[9px] text-gray-400 font-black uppercase mt-1">Overall</p>
                         </div>
                       </div>

                       <div className="grid grid-cols-2 gap-6 mb-6 pb-6 border-b border-gray-200">
                         <div className="bg-white p-4 rounded-xl">
                           <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-2">Student Contact</p>
                           <p className="text-sm font-black text-gray-900">{alert.contact}</p>
                         </div>
                         <div className="bg-white p-4 rounded-xl">
                           <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-2">Parent Contact</p>
                           <p className="text-sm font-black text-gray-900">{alert.parentContact}</p>
                         </div>
                       </div>

                       {alert.type === 'LATE_COMER' && (
                         <div className="bg-white p-4 rounded-xl mb-6">
                           <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-2">Late Count Today</p>
                           <p className="text-2xl font-black text-amber-600">{alert.lateCount} Period(s)</p>
                         </div>
                       )}

                       <div className="flex gap-4">
                         <button className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-3 active:scale-95">
                           <Phone size={16} /> CALL NOW
                         </button>
                         <button className="flex-1 px-6 py-4 bg-gray-100 text-gray-900 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-all active:scale-95">
                           Send SMS
                         </button>
                       </div>
                     </div>
                   ))
                 )}
              </div>
           </div>
        </div>
      )}

      <div className="bg-white p-12 rounded-[4rem] shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-12">
           <div className="space-y-4">
              <div className="flex items-center gap-5">
                <h2 className="text-4xl font-black text-gray-900 uppercase tracking-tighter leading-none">ATTENDANCE INTELLIGENCE</h2>
                <div className="px-6 py-2 bg-emerald-50 text-emerald-600 rounded-full text-[11px] font-black uppercase tracking-widest border border-emerald-100 flex items-center gap-3">
                   <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div> LIVE
                </div>
              </div>
              <p className="text-[11px] text-gray-400 font-black uppercase tracking-[0.4em] flex items-center gap-4">
                <RefreshCw size={16} className="text-blue-500 animate-spin-slow" /> LAST SYNCHRONIZED: {new Date().toLocaleTimeString('en-GB')}
              </p>
           </div>
           <div className="flex flex-wrap items-center gap-6">
              <div className="flex p-2 bg-gray-50/50 rounded-[2.5rem] border border-gray-100 shadow-inner">
                 {['OVERVIEW', 'PERIOD PATTERNS', 'COMPARE', 'RISK LIST'].map(tab => (
                   <button 
                    key={tab}
                    disabled={!isAdmin}
                    onClick={() => setActiveAdminTab(tab as any)}
                    className={`px-10 py-4.5 rounded-[2rem] text-[11px] font-black uppercase tracking-widest transition-all ${
                      activeAdminTab === tab ? 'bg-blue-600 text-white shadow-2xl' : 'text-gray-400 hover:text-gray-900'
                    } disabled:opacity-40 disabled:cursor-not-allowed`}
                   >
                     {tab}
                   </button>
                 ))}
              </div>
              {isAdmin && (
                 <button onClick={() => setShowAiModal(true)} className="flex items-center gap-4 px-10 py-5 bg-indigo-50 text-indigo-600 rounded-[2.5rem] text-[11px] font-black uppercase tracking-widest border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-95">
                    <BrainCircuit size={22} className="animate-pulse" /> ADVANCED THINKING HUB
                 </button>
              )}
           </div>
        </div>

        {selectedDeptKey ? renderDrilldown() : (
          <>
            {activeAdminTab === 'OVERVIEW' && renderOverview()}
            {activeAdminTab === 'PERIOD PATTERNS' && renderPeriodPatterns()}
            {activeAdminTab === 'COMPARE' && renderCompare()}
            {activeAdminTab === 'RISK LIST' && renderRiskList()}
          </>
        )}
      </div>

      {/* AI Thinking Engine Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/70 backdrop-blur-2xl p-6 animate-in fade-in duration-300">
           <div className="bg-white rounded-[4rem] w-full max-w-5xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col border border-white/20">
              <div className="bg-gray-900 p-12 flex justify-between items-center text-white shrink-0 shadow-2xl relative z-10">
                 <div className="flex items-center gap-8">
                    <div className="p-6 bg-indigo-600 rounded-[2rem] shadow-2xl shadow-indigo-500/30"><BrainCircuit size={44} /></div>
                    <div>
                       <h3 className="text-4xl font-black uppercase tracking-tighter leading-none">Institutional Intelligence</h3>
                       <p className="text-[11px] text-white/30 font-black uppercase tracking-[0.5em] mt-5 italic">High-Budget Reasoning Canvas • Gemini 3 Pro Engine</p>
                    </div>
                 </div>
                 <button onClick={() => { setShowAiModal(false); setAiResponse(null); }} className="p-8 bg-white/5 hover:bg-white/10 rounded-[2.5rem] transition-all"><X size={36}/></button>
              </div>
              <div className="flex-1 overflow-y-auto p-16 bg-gray-50/50 space-y-12">
                 <div className="bg-white p-14 rounded-[4rem] shadow-sm border border-gray-100 ring-1 ring-gray-100">
                    <h4 className="text-[12px] font-black text-indigo-600 uppercase tracking-[0.4em] mb-10 flex items-center gap-4"><Zap size={22}/> Complex Query Interface</h4>
                    <textarea 
                      className="w-full p-10 rounded-[3rem] border-none bg-gray-50 focus:bg-white focus:ring-8 focus:ring-indigo-500/5 outline-none text-base font-black tracking-tight h-56 resize-none transition-all placeholder:text-gray-300 shadow-inner" 
                      placeholder="Input multidimensional inquiry (e.g. Analysis of the correlation between full day absentees in IT and late-comers in MECH...)"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                    />
                    <button 
                      onClick={handleDeepIntelligence}
                      disabled={isThinking || !aiPrompt.trim()}
                      className="mt-12 w-full py-10 bg-gray-900 text-white rounded-[3rem] font-black uppercase tracking-[0.5em] text-[14px] shadow-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-8 disabled:opacity-30 active:scale-95"
                    >
                       {isThinking ? <Loader2 className="animate-spin" size={28} /> : <Zap size={26} />}
                       {isThinking ? "Intelligence Reasoning In Progress..." : "Execute Deep Analytical Reasoning"}
                    </button>
                 </div>

                 {aiResponse && (
                   <div className="bg-white p-20 rounded-[5rem] shadow-2xl border border-indigo-100 animate-in slide-in-from-bottom-12 duration-1000 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50 rounded-full -mr-40 -mt-40 blur-[120px] opacity-60"></div>
                      <div className="flex items-center gap-8 mb-14 relative z-10">
                         <div className="w-16 h-16 bg-emerald-100 rounded-[2rem] flex items-center justify-center text-emerald-600 shadow-sm"><CheckCircle size={36}/></div>
                         <h4 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Analysis Outcome</h4>
                      </div>
                      <div className="prose prose-indigo max-w-none text-gray-700 font-bold leading-relaxed italic text-2xl whitespace-pre-wrap relative z-10 selection:bg-indigo-100">
                         {aiResponse}
                      </div>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceDashboard;
