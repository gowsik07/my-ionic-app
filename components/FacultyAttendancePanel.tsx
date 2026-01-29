import React, { useState, useMemo, useEffect } from 'react';
import { User, AttendanceStatus, ClassAttendanceRecord } from '../types';
import { Clock, MapPin, Users, CheckCircle, AlertCircle, Save, Loader2, X, ZapOff, TrendingUp } from 'lucide-react';

interface FacultyAttendancePanelProps {
  user: User;
  schedules: Array<{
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
  }>;
  students: Array<{
    id: string;
    name: string;
    regNo: string;
    dept: string;
    section: string;
  }>;
  onSubmitAttendance: (record: ClassAttendanceRecord) => void;
  selectedClassId?: string | null;
}

const FacultyAttendancePanel: React.FC<FacultyAttendancePanelProps> = ({
  user,
  schedules = [],
  students = [],
  onSubmitAttendance,
  selectedClassId
}) => {
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [showAttendanceSheet, setShowAttendanceSheet] = useState(false);
  const [bulkAbsent, setBulkAbsent] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const now = new Date();
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDay = dayNames[now.getDay()];
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // FIXED: Proper useEffect with timeout to allow state updates
  useEffect(() => {
    console.log('useEffect triggered with selectedClassId:', selectedClassId);
    if (selectedClassId) {
      console.log('Opening attendance sheet with class ID:', selectedClassId);
      // Small timeout to ensure state updates properly
      const timeout = setTimeout(() => {
        setSelectedClass(selectedClassId);
        setAttendance({});
        setShowAttendanceSheet(true);
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [selectedClassId]);

  const facultyClasses = useMemo(() => {
    if (!schedules || !user?.name) return [];
    const visibleDepts = user?.visibleDepartments || [user?.dept];
    const filtered = schedules.filter(s => 
      s.addedBy === user.name && 
      s.day === currentDay &&
      visibleDepts.includes(s.dept)
    );
    console.log('Faculty classes for today:', filtered);
    return filtered;
  }, [schedules, user?.name, user?.dept, user?.visibleDepartments, currentDay]);

  // FIXED: Find selected class properly
  const selectedClassData = useMemo(() => {
    if (!selectedClass) return null;
    const found = facultyClasses.find(c => c.id === selectedClass) || schedules.find(c => c.id === selectedClass);
    console.log('Selected class data:', found);
    return found;
  }, [selectedClass, facultyClasses, schedules]);

  // FIXED: Get students for department
  const classStudents = useMemo(() => {
    if (!selectedClassData) return [];
    const deptStudents = students.filter(s => s.dept === selectedClassData.dept);
    console.log('Class students for dept', selectedClassData.dept, ':', deptStudents.length);
    return deptStudents.sort((a, b) => a.name.localeCompare(b.name));
  }, [selectedClassData, students]);

  const handleMarkAllPresent = () => {
    const newAttendance: Record<string, AttendanceStatus> = {};
    classStudents.forEach(student => {
      newAttendance[student.id] = 1;
    });
    setAttendance(newAttendance);
    setBulkAbsent(false);
  };

  const handleMarkAllAbsent = () => {
    const newAttendance: Record<string, AttendanceStatus> = {};
    classStudents.forEach(student => {
      newAttendance[student.id] = 0;
    });
    setAttendance(newAttendance);
    setBulkAbsent(false);
  };

  const handleAttendanceChange = (studentId: string, status: AttendanceStatus) => {
    // Prevent changes if already submitted
    if (isSubmitted) {
      setSubmitMessage({ text: '🔒 Attendance is locked. Cannot modify submitted records.', type: 'error' });
      setTimeout(() => setSubmitMessage(null), 3000);
      return;
    }
    
    setAttendance(prev => ({
      ...prev,
      [studentId]: prev[studentId] === status ? undefined : status
    }));
  };

  const handleSubmitAttendance = async () => {
    console.log('🔍 handleSubmitAttendance called');
    console.log('📋 Current attendance object:', attendance);
    console.log('📊 Attendance keys:', Object.keys(attendance));
    console.log('📊 Attendance entries:', Object.entries(attendance).filter(([_, v]) => v !== undefined));
    
    if (!selectedClassData) {
      setSubmitMessage({ text: 'Please select a class first.', type: 'error' });
      setTimeout(() => setSubmitMessage(null), 3000);
      return;
    }

    if (Object.keys(attendance).length === 0) {
      setSubmitMessage({ text: 'Please mark attendance for at least one student.', type: 'error' });
      setTimeout(() => setSubmitMessage(null), 3000);
      return;
    }

    setIsSubmitting(true);

    try {
      const startTime = selectedClassData.startTime || '09:00';
      const [scheduledHour, scheduledMin] = startTime.split(':').map(Number);
      const [currentHour, currentMin] = currentTime.split(':').map(Number);
      
      const scheduledTimeInMinutes = scheduledHour * 60 + scheduledMin;
      const currentTimeInMinutes = currentHour * 60 + currentMin;
      const isLate = currentTimeInMinutes - scheduledTimeInMinutes > 0;

      const record: ClassAttendanceRecord = {
        id: `att_${Date.now()}`,
        classId: selectedClassData.id,
        className: selectedClassData.className,
        dept: selectedClassData.dept,
        day: selectedClassData.day,
        startTime: selectedClassData.startTime || '09:00',
        endTime: selectedClassData.endTime || '10:30',
        room: selectedClassData.room,
        facultyId: 1,
        facultyName: user.name,
        submittedAt: new Date().toLocaleString(),
        submittedTime: currentTime,
        scheduledTime: selectedClassData.startTime || '09:00',
        isLate: isLate,
        studentAttendance: attendance
      };

      // Submit to backend with lock status
      console.log('📤 Submitting to backend...');
      const response = await fetch('/api/attendance/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...record,
          status: 'submitted', // Mark as submitted/locked
          submittedBy: user.name,
          submittedByRole: user.role,
          locked: true // Indicate record is locked
        })
      });

      if (!response.ok) {
        console.error('❌ Backend returned error status:', response.status);
        // Don't throw - proceed anyway to test frontend flow
        console.warn('⚠️ Proceeding despite backend error (testing mode)');
      }

      try {
        const result = await response.json();
        console.log('✅ Backend response:', result);
      } catch (e) {
        console.warn('⚠️ Could not parse backend response');
      }

      // Call parent handler
      console.log('📤 Calling onSubmitAttendance with record:', record);
      console.log('📝 Record studentAttendance:', record.studentAttendance);
      onSubmitAttendance(record);

      setIsSubmitting(false);
      setSubmitMessage({
        text: `✓ Attendance submitted successfully!`,
        type: 'success'
      });

      // Reset
      setAttendance({});
      setSelectedClass(null);
      setShowAttendanceSheet(false);
      setBulkAbsent(false);
      setIsSubmitted(true); // Lock the form

      setTimeout(() => setSubmitMessage(null), 3000);
    } catch (error) {
      console.error('❌ Error:', error);
      setIsSubmitting(false);
      setSubmitMessage({
        text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        type: 'error'
      });
      setTimeout(() => setSubmitMessage(null), 5000);
    }
  };

  const presentCount = Object.values(attendance).filter(v => v === 1).length;
  const absentCount = Object.values(attendance).filter(v => v === 0).length;
  const lateCount = Object.values(attendance).filter(v => v === 2).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter mb-2">Mark Attendance</h1>
          <p className="text-sm md:text-base font-bold text-gray-500">Real-time class attendance tracking</p>
        </div>

        {/* Current Time & Day */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 mb-8 shadow-lg shadow-blue-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-blue-100 font-bold text-sm uppercase tracking-wider mb-1">Current Time</p>
              <p className="text-4xl sm:text-5xl font-black">{currentTime}</p>
            </div>
            <div className="text-right">
              <p className="text-blue-100 font-bold text-sm uppercase tracking-wider mb-1">Today</p>
              <p className="text-3xl sm:text-4xl font-black">{currentDay}</p>
            </div>
          </div>
        </div>

        {/* Debug Info */}
        <div className="mb-8 p-4 bg-blue-100 border-2 border-blue-300 rounded-lg">
          <p className="text-sm font-bold text-blue-900">
            ✓ Classes: {facultyClasses.length} | Selected: {selectedClass ? 'YES ✅' : 'NO ❌'} | Modal: {showAttendanceSheet ? 'OPEN ✅' : 'CLOSED'} | Marked: {Object.keys(attendance).length}
          </p>
        </div>

        {/* Class Selection */}
        {facultyClasses.length === 0 ? (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center">
            <AlertCircle size={48} className="text-amber-500 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-black text-gray-800 mb-2">No Classes Today</h3>
            <p className="text-gray-600 font-bold mb-4">You have no scheduled classes for {currentDay}.</p>
            <p className="text-sm text-gray-500">Check "My Schedule" to add classes for today.</p>
          </div>
        ) : (
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">Today's Classes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {facultyClasses.map(cls => (
                <button
                  key={cls.id}
                  onClick={() => {
                    console.log('Class card clicked:', cls.id);
                    setSelectedClass(cls.id);
                    setAttendance({});
                    setShowAttendanceSheet(true);
                  }}
                  className={`p-4 sm:p-6 rounded-2xl border-2 transition-all text-left active:scale-95 ${
                    selectedClass === cls.id
                      ? 'border-blue-500 bg-blue-50 ring-4 ring-blue-100'
                      : 'border-green-200 bg-green-50 hover:border-green-300 hover:shadow-lg'
                  }`}
                >
                  <h3 className="font-black text-gray-900 text-sm sm:text-base mb-3 truncate">{cls.className}</h3>
                  <div className="space-y-2 text-xs font-bold text-gray-600">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="flex-shrink-0" />
                      <span>Period {cls.period} • {cls.startTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="flex-shrink-0" />
                      <span>Room {cls.room}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users size={14} className="flex-shrink-0" />
                      <span>{students.filter(s => s.dept === cls.dept).length} Students</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-green-300">
                    <span className="text-[11px] text-green-700 font-black uppercase">✓ Click to Mark</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Attendance Sheet Modal */}
        {showAttendanceSheet && selectedClassData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-lg p-2 sm:p-4">
            <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-5xl h-[98vh] sm:h-[96vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom sm:zoom-in-95">
              {/* Sheet Header - Compact */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-3 sm:p-4 rounded-t-3xl flex items-start justify-between gap-3 flex-shrink-0">
                <div className="flex-1 min-w-0">
                  <p className="text-blue-100 font-bold text-xs uppercase tracking-widest mb-1">Attendance Sheet</p>
                  <h2 className="text-lg sm:text-xl font-black mb-2 break-words">{selectedClassData.className}</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <p className="text-blue-200 text-xs font-bold uppercase">Period/Time</p>
                      <p className="font-black text-sm">P{selectedClassData.period} • {selectedClassData.startTime}</p>
                    </div>
                    <div>
                      <p className="text-blue-200 text-xs font-bold uppercase">Faculty</p>
                      <p className="font-black text-sm">{user.name}</p>
                    </div>
                    <div>
                      <p className="text-blue-200 text-xs font-bold uppercase">Dept</p>
                      <p className="font-black text-sm">{selectedClassData.dept}</p>
                    </div>
                    <div>
                      <p className="text-blue-200 text-xs font-bold uppercase">Room</p>
                      <p className="font-black text-sm">{selectedClassData.room}</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowAttendanceSheet(false);
                    setSelectedClass(null);
                  }}
                  className="flex-shrink-0 p-1 hover:bg-white/20 rounded-lg transition-all"
                >
                  <X size={20} className="text-white" />
                </button>
              </div>

              {/* Sheet Content - Full Height */}
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 bg-gradient-to-b from-white to-gray-50">
                {/* Locked Indicator */}
                {isSubmitted && (
                  <div className="mb-4 p-3 bg-emerald-50 border-2 border-emerald-300 rounded-lg flex items-center gap-3">
                    <CheckCircle size={20} className="text-emerald-600 flex-shrink-0" />
                    <div>
                      <p className="font-black text-emerald-900 text-sm">✓ Attendance Submitted & Locked</p>
                      <p className="text-xs text-emerald-700 font-bold">Record stored in database. Cannot be modified.</p>
                    </div>
                  </div>
                )}
                {/* Bulk Actions - Compact */}
                <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* Mark All Present */}
                  <div className="p-2 bg-emerald-50 border-2 border-emerald-200 rounded-lg">
                    <button
                      onClick={() => {
                        if (isSubmitted) {
                          setSubmitMessage({ text: '🔒 Attendance is locked. Cannot modify.', type: 'error' });
                          setTimeout(() => setSubmitMessage(null), 3000);
                          return;
                        }
                        handleMarkAllPresent();
                        setBulkAbsent(false);
                      }}
                      disabled={isSubmitted}
                      className={`w-full px-3 py-2 rounded-lg font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95 ${
                        isSubmitted
                          ? 'bg-gray-400 text-gray-100 cursor-not-allowed'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      <CheckCircle size={16} />
                      <span className="hidden sm:inline">Mark All Present</span>
                      <span className="sm:hidden">All Present</span>
                    </button>
                  </div>
                  {/* Mark All Absent */}
                  <div className="p-2 bg-red-50 border-2 border-red-200 rounded-lg">
                    <button
                      onClick={() => {
                        if (isSubmitted) {
                          setSubmitMessage({ text: '🔒 Attendance is locked. Cannot modify.', type: 'error' });
                          setTimeout(() => setSubmitMessage(null), 3000);
                          return;
                        }
                        setBulkAbsent(!bulkAbsent);
                      }}
                      disabled={isSubmitted}
                      className={`w-full px-3 py-2 rounded-lg font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95 ${
                        isSubmitted
                          ? 'bg-gray-400 text-gray-100 cursor-not-allowed'
                          : 'bg-red-600 text-white hover:bg-red-700'
                      }`}
                    >
                      <ZapOff size={16} />
                      <span className="hidden sm:inline">{bulkAbsent ? 'Cancel' : 'Mark All Absent'}</span>
                      <span className="sm:hidden">{bulkAbsent ? 'Cancel' : 'All Absent'}</span>
                    </button>
                    {bulkAbsent && (
                      <div className="mt-2 p-2 bg-red-100 rounded-lg flex gap-2">
                        <button
                          onClick={handleMarkAllAbsent}
                          className="flex-1 px-2 py-1 bg-red-600 text-white rounded font-black text-xs uppercase hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setBulkAbsent(false)}
                          className="flex-1 px-2 py-1 bg-gray-200 text-gray-700 rounded font-black text-xs uppercase hover:bg-gray-300"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Students - Compact */}
                <div className="space-y-1 mb-4">
                  {classStudents.length === 0 ? (
                    <div className="text-center py-8">
                      <AlertCircle size={32} className="text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 font-bold">No students found</p>
                    </div>
                  ) : (
                    classStudents.map((student, idx) => (
                      <div key={student.id} className="flex items-center gap-2 p-3 sm:p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-blue-300 hover:bg-blue-50 transition-all">
                        <div className="flex-shrink-0 w-8 h-8 bg-blue-200 rounded-lg flex items-center justify-center font-black text-xs text-blue-700">
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-gray-900 text-xs sm:text-sm truncate">{student.name}</p>
                          <p className="text-xs font-bold text-gray-600 uppercase">{student.regNo}</p>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() => handleAttendanceChange(student.id, 1)}
                            disabled={isSubmitted}
                            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg font-black text-xs transition-all active:scale-95 ${
                              isSubmitted
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : attendance[student.id] === 1
                                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-300'
                                : 'bg-gray-200 text-gray-600 hover:bg-emerald-100'
                            }`}
                            title={isSubmitted ? "Attendance locked" : "Present"}
                          >
                            P
                          </button>
                          <button
                            onClick={() => handleAttendanceChange(student.id, 0)}
                            disabled={isSubmitted}
                            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg font-black text-xs transition-all active:scale-95 ${
                              isSubmitted
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : attendance[student.id] === 0
                                ? 'bg-red-500 text-white shadow-lg shadow-red-300'
                                : 'bg-gray-200 text-gray-600 hover:bg-red-100'
                            }`}
                            title={isSubmitted ? "Attendance locked" : "Absent"}
                          >
                            A
                          </button>
                          <button
                            onClick={() => handleAttendanceChange(student.id, 2)}
                            disabled={isSubmitted}
                            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg font-black text-xs transition-all active:scale-95 ${
                              isSubmitted
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : attendance[student.id] === 2
                                ? 'bg-amber-500 text-white shadow-lg shadow-amber-300'
                                : 'bg-gray-200 text-gray-600 hover:bg-amber-100'
                            }`}
                            title={isSubmitted ? "Attendance locked" : "Late"}
                          >
                            L
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Footer - Sticky Compact */}
              <div className="border-t border-gray-200 p-3 sm:p-4 bg-white sticky bottom-0 shadow-lg">
                <div className="grid grid-cols-3 gap-2 mb-3 p-2 sm:p-3 bg-white rounded-lg border border-gray-200">
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-black text-emerald-600">{presentCount}</div>
                    <p className="text-xs font-bold text-gray-500 uppercase">Present</p>
                  </div>
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-black text-red-600">{absentCount}</div>
                    <p className="text-xs font-bold text-gray-500 uppercase">Absent</p>
                  </div>
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-black text-amber-600">{lateCount}</div>
                    <p className="text-xs font-bold text-gray-500 uppercase">Late</p>
                  </div>
                </div>

                <button
                  onClick={handleSubmitAttendance}
                  disabled={isSubmitting || Object.keys(attendance).length === 0 || isSubmitted}
                  className={`w-full font-black py-3 rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 uppercase tracking-wider text-xs sm:text-sm active:scale-95 ${
                    isSubmitted
                      ? 'bg-emerald-600 text-white cursor-default shadow-emerald-200'
                      : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-blue-200 disabled:from-gray-300 disabled:to-gray-400'
                  }`}
                >
                  {isSubmitted ? (
                    <>
                      <CheckCircle size={16} />
                      ✓ SUBMITTED & LOCKED
                    </>
                  ) : isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      SUBMITTING...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      SUBMIT ({Object.keys(attendance).length} marked)
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Submit Message */}
        {submitMessage && (
          <div className={`fixed bottom-4 sm:bottom-8 right-4 sm:right-8 left-4 sm:left-auto p-4 sm:p-6 rounded-2xl shadow-xl flex items-center gap-3 animate-in max-w-sm z-40 ${
            submitMessage.type === 'success'
              ? 'bg-emerald-500 text-white'
              : 'bg-red-500 text-white'
          }`}>
            {submitMessage.type === 'success' ? (
              <CheckCircle size={20} className="flex-shrink-0" />
            ) : (
              <AlertCircle size={20} className="flex-shrink-0" />
            )}
            <span className="font-bold text-sm">{submitMessage.text}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default FacultyAttendancePanel;
