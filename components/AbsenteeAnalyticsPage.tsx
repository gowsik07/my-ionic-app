import React, { useMemo, useState } from 'react';
import { User, ClassAttendanceRecord } from '../types';
import { Phone, AlertCircle, Users, Calendar, TrendingDown, CheckCircle, Download } from 'lucide-react';

interface AbsenteeAnalyticsPageProps {
  user: User;
  attendanceRecords: ClassAttendanceRecord[];
  students: Array<{
    id: string;
    name: string;
    regNo: string;
    dept: string;
    section: string;
    phone?: string;
  }>;
}

const AbsenteeAnalyticsPage: React.FC<AbsenteeAnalyticsPageProps> = ({
  user,
  attendanceRecords = [],
  students = []
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedClass, setSelectedClass] = useState<ClassAttendanceRecord | null>(null);
  const [showAbsenteeModal, setShowAbsenteeModal] = useState(false);

  const isHOD = user?.name?.toLowerCase().includes('hod');

  // Restrict access to HOD only
  if (!isHOD) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 sm:p-6 md:p-8 flex items-center justify-center">
        <div className="max-w-md w-full">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/30 p-8 text-center shadow-xl">
            <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-black text-white mb-2">Access Denied</h2>
            <p className="text-white/80 font-bold mb-6">Absentee Analytics is restricted to HOD personnel only. Please contact your HOD for attendance reports.</p>
            <button
              onClick={() => window.history.back()}
              className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white font-bold rounded-lg transition-colors ring-1 ring-white/30"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filter records by HOD's department
  const deptFilteredRecords = useMemo(() => {
    return attendanceRecords.filter(r => r.dept === user.dept);
  }, [attendanceRecords, user.dept]);

  // Filter by selected date
  const dateFilteredRecords = useMemo(() => {
    return deptFilteredRecords.filter(r => {
      const recordDate = new Date(r.submittedAt).toISOString().split('T')[0];
      return recordDate === selectedDate;
    });
  }, [deptFilteredRecords, selectedDate]);

  // Get absentees for selected class
  const classAbsentees = useMemo(() => {
    if (!selectedClass) return [];

    const absentStudents: Record<string, { student: any; count: number }> = {};

    // Get all absentees from selected class
    const absentIds = Object.entries(selectedClass.studentAttendance || {})
      .filter(([_, status]) => status === 0)
      .map(([id]) => id);

    absentIds.forEach(id => {
      const student = students.find(s => s.id === id);
      if (student) {
        absentStudents[id] = {
          student,
          count: 1
        };
      }
    });

    return Object.values(absentStudents).sort((a, b) => 
      (a.student?.name || '').localeCompare(b.student?.name || '')
    );
  }, [selectedClass, students]);

  // Get full day absentees (absent in all classes on a day)
  const fullDayAbsentees = useMemo(() => {
    const allClassesOnDay = dateFilteredRecords;
    if (allClassesOnDay.length === 0) return [];

    const studentClassMap: Record<string, { present: boolean; absent: boolean }> = {};

    allClassesOnDay.forEach(record => {
      Object.entries(record.studentAttendance || {}).forEach(([studentId, status]) => {
        if (!studentClassMap[studentId]) {
          studentClassMap[studentId] = { present: false, absent: false };
        }
        if (status === 1) studentClassMap[studentId].present = true;
        if (status === 0) studentClassMap[studentId].absent = true;
      });
    });

    return Object.entries(studentClassMap)
      .filter(([_, attendance]) => attendance.absent && !attendance.present)
      .map(([studentId]) => {
        const student = students.find(s => s.id === studentId);
        return { student, date: selectedDate };
      })
      .filter(a => a.student)
      .sort((a, b) => (a.student?.name || '').localeCompare(b.student?.name || ''));
  }, [dateFilteredRecords, students, selectedDate]);

  // Get partial absentees (absent in some but not all classes)
  const partialAbsentees = useMemo(() => {
    const allClassesOnDay = dateFilteredRecords;
    if (allClassesOnDay.length === 0) return [];

    const studentAbsenceCount: Record<string, number> = {};
    const studentDetails: Record<string, any> = {};

    allClassesOnDay.forEach(record => {
      Object.entries(record.studentAttendance || {}).forEach(([studentId, status]) => {
        if (status === 0) {
          studentAbsenceCount[studentId] = (studentAbsenceCount[studentId] || 0) + 1;
          if (!studentDetails[studentId]) {
            studentDetails[studentId] = students.find(s => s.id === studentId);
          }
        }
      });
    });

    return Object.entries(studentAbsenceCount)
      .filter(([studentId]) => {
        const totalClasses = allClassesOnDay.length;
        const absenceCount = studentAbsenceCount[studentId];
        return absenceCount > 0 && absenceCount < totalClasses;
      })
      .map(([studentId, count]) => ({
        student: studentDetails[studentId],
        absentCount: count,
        totalClasses: allClassesOnDay.length
      }))
      .sort((a, b) => b.absentCount - a.absentCount);
  }, [dateFilteredRecords, students]);

  // Get frequently absentees (historical - across all dates)
  const frequentlyAbsentees = useMemo(() => {
    const studentAbsenceMap: Record<string, { dates: number; student: any }> = {};

    deptFilteredRecords.forEach(record => {
      Object.entries(record.studentAttendance || {}).forEach(([studentId, status]) => {
        if (status === 0) {
          if (!studentAbsenceMap[studentId]) {
            studentAbsenceMap[studentId] = {
              dates: 0,
              student: students.find(s => s.id === studentId)
            };
          }
          studentAbsenceMap[studentId].dates += 1;
        }
      });
    });

    return Object.values(studentAbsenceMap)
      .filter(a => a.dates >= 3)
      .sort((a, b) => b.dates - a.dates);
  }, [deptFilteredRecords, students]);

  const handleCall = (phoneNumber?: string) => {
    if (!phoneNumber) {
      alert('Phone number not available');
      return;
    }
    window.location.href = `tel:${phoneNumber}`;
  };

  const downloadAbsenteeReport = () => {
    let csv = 'Category,Student Name,Reg No,Section,Department,Absence Count,Phone\n';

    // Full day absentees
    fullDayAbsentees.forEach(item => {
      csv += `Full Day Absent,${item.student?.name},${item.student?.regNo},${item.student?.section},${item.student?.dept},1,${item.student?.phone || 'N/A'}\n`;
    });

    // Partial absentees
    partialAbsentees.forEach(item => {
      csv += `Partial Absent,${item.student?.name},${item.student?.regNo},${item.student?.section},${item.student?.dept},${item.absentCount},${item.student?.phone || 'N/A'}\n`;
    });

    // Frequently absentees
    frequentlyAbsentees.forEach(item => {
      csv += `Frequent Absent,${item.student?.name},${item.student?.regNo},${item.student?.section},${item.student?.dept},${item.dates},${item.student?.phone || 'N/A'}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `absentee-report-${selectedDate}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter mb-2">
              Department Absentees
            </h1>
            <p className="text-sm md:text-base font-bold text-gray-500">
              {user.dept} real-time absentee tracking & management
            </p>
          </div>
          <div className="flex items-center gap-2 px-6 py-3 bg-emerald-100 text-emerald-700 rounded-2xl font-black text-sm shadow-lg h-fit border-2 border-emerald-300">
            <div className="w-2 h-2 bg-emerald-600 rounded-full animate-pulse"></div>
            <span className="hidden sm:inline">Live Analytics</span>
            <span className="sm:hidden">Live</span>
          </div>
        </div>

        {/* Date Filter */}
        <div className="mb-8 bg-white rounded-2xl border-2 border-gray-100 p-6 shadow-sm">
          <label className="block text-sm font-black text-gray-700 mb-3 uppercase tracking-wider">Select Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full sm:w-64 px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
          />
        </div>

        {/* Classes List */}
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 sm:p-8 mb-8">
          <h2 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">Select Class</h2>

          {dateFilteredRecords.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle size={48} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-bold">No records for this date</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dateFilteredRecords.map(record => {
                const absentCount = Object.values(record.studentAttendance || {})
                  .filter(v => v === 0).length;

                return (
                  <button
                    key={record.id}
                    onClick={() => {
                      setSelectedClass(record);
                      setShowAbsenteeModal(true);
                    }}
                    className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200 hover:shadow-lg transition-all text-left active:scale-95"
                  >
                    <h3 className="font-black text-gray-900 mb-2">{record.className}</h3>
                    <div className="space-y-1 text-xs font-bold text-gray-600">
                      <p>{record.facultyName}</p>
                      <p>{record.day} • {record.startTime || 'N/A'}</p>
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-blue-200">
                        <AlertCircle size={14} className="text-red-600" />
                        <span className="text-red-600">{absentCount} Absent</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Full Day Absentees */}
        <div className="bg-white rounded-2xl border-2 border-red-200 bg-red-50 p-6 sm:p-8 mb-8">
          <h2 className="text-2xl font-black text-red-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
            <AlertCircle size={24} />
            Full Day Absentees ({fullDayAbsentees.length})
          </h2>

          {fullDayAbsentees.length === 0 ? (
            <p className="text-red-700 font-bold">No full day absentees on this date</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {fullDayAbsentees.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-lg border border-red-200 hover:shadow-md transition-all">
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-gray-900 truncate">{item.student?.name}</p>
                    <div className="flex items-center gap-3 text-xs font-bold text-gray-600 mt-1">
                      <span>{item.student?.regNo}</span>
                      <span>{item.student?.section}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCall(item.student?.phone)}
                    className="flex-shrink-0 p-3 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all flex items-center gap-2"
                    title="Call Parent"
                  >
                    <Phone size={18} />
                    <span className="text-xs font-black hidden sm:inline">CALL</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Partial Absentees */}
        <div className="bg-white rounded-2xl border-2 border-amber-200 bg-amber-50 p-6 sm:p-8 mb-8">
          <h2 className="text-2xl font-black text-amber-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
            <TrendingDown size={24} />
            Partial Absentees ({partialAbsentees.length})
          </h2>

          {partialAbsentees.length === 0 ? (
            <p className="text-amber-700 font-bold">No partial absentees on this date</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {partialAbsentees.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-lg border border-amber-200 hover:shadow-md transition-all">
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-gray-900 truncate">{item.student?.name}</p>
                    <div className="flex items-center gap-3 text-xs font-bold text-gray-600 mt-1">
                      <span>{item.student?.regNo}</span>
                      <span className="text-amber-600">
                        {item.absentCount}/{item.totalClasses} classes
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCall(item.student?.phone)}
                    className="flex-shrink-0 p-3 bg-amber-100 text-amber-600 rounded-lg hover:bg-amber-200 transition-all flex items-center gap-2"
                    title="Call Parent"
                  >
                    <Phone size={18} />
                    <span className="text-xs font-black hidden sm:inline">CALL</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Frequently Absentees */}
        <div className="bg-white rounded-2xl border-2 border-purple-200 bg-purple-50 p-6 sm:p-8">
          <h2 className="text-2xl font-black text-purple-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
            <Users size={24} />
            Frequently Absentees (3+ times) ({frequentlyAbsentees.length})
          </h2>

          {frequentlyAbsentees.length === 0 ? (
            <p className="text-purple-700 font-bold">No frequently absentees</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-purple-200">
                    <th className="px-4 py-4 text-left font-black text-purple-900 uppercase">Student Name</th>
                    <th className="px-4 py-4 text-center font-black text-purple-900 uppercase">Reg No</th>
                    <th className="px-4 py-4 text-center font-black text-purple-900 uppercase">Absence Count</th>
                    <th className="px-4 py-4 text-center font-black text-purple-900 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {frequentlyAbsentees.map((item, idx) => (
                    <tr key={idx} className="border-b border-purple-200 hover:bg-purple-100 transition-colors">
                      <td className="px-4 py-4 font-black text-gray-900">{item.student?.name}</td>
                      <td className="px-4 py-4 text-center font-bold text-gray-700">{item.student?.regNo}</td>
                      <td className="px-4 py-4 text-center font-black text-purple-600">{item.dates}</td>
                      <td className="px-4 py-4 text-center">
                        <button
                          onClick={() => handleCall(item.student?.phone)}
                          className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-all inline-flex items-center gap-2"
                        >
                          <Phone size={16} />
                          <span className="text-xs font-black uppercase hidden sm:inline">Call</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Absentee Modal */}
        {showAbsenteeModal && selectedClass && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-lg p-4">
            <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-2xl max-h-[95vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom sm:zoom-in-95">
              {/* Header */}
              <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-4 sm:p-8 rounded-t-3xl">
                <h2 className="text-2xl sm:text-3xl font-black mb-2">{selectedClass.className}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm font-bold">
                  <div>
                    <p className="text-red-100">Faculty</p>
                    <p>{selectedClass.facultyName}</p>
                  </div>
                  <div>
                    <p className="text-red-100">Day</p>
                    <p>{selectedClass.day}</p>
                  </div>
                  <div>
                    <p className="text-red-100">Time</p>
                    <p>{selectedClass.startTime} - {selectedClass.endTime}</p>
                  </div>
                  <div>
                    <p className="text-red-100">Submitted</p>
                    <p>{selectedClass.submittedTime}</p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-8">
                <h3 className="text-lg font-black text-gray-900 mb-4">Absentees ({classAbsentees.length})</h3>

                {classAbsentees.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle size={48} className="text-emerald-400 mx-auto mb-3" />
                    <p className="text-emerald-600 font-bold">No absentees in this class!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {classAbsentees.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-gray-900 truncate">{item.student?.name}</p>
                          <div className="flex items-center gap-3 text-xs font-bold text-gray-600 mt-1">
                            <span>{item.student?.regNo}</span>
                            <span>{item.student?.section}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleCall(item.student?.phone)}
                          className="flex-shrink-0 p-3 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all flex items-center gap-2"
                          title="Call Parent"
                        >
                          <Phone size={18} />
                          <span className="text-xs font-black hidden sm:inline">CALL</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Close Button */}
              <div className="border-t border-gray-200 p-4 bg-gray-50">
                <button
                  onClick={() => setShowAbsenteeModal(false)}
                  className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-black uppercase tracking-wider hover:bg-gray-300 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AbsenteeAnalyticsPage;
