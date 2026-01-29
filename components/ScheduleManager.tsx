import React, { useState, useMemo, useEffect } from 'react';
import { User } from '../types';
import { Plus, Edit2, Trash2, Calendar, Clock, MapPin, Users, CheckCircle, AlertCircle, X, Save, Lock } from 'lucide-react';

interface Schedule {
  id: string;
  className: string;
  dept: string;
  day: string;
  period?: number;
  startTime?: string;
  endTime?: string;
  room: string;
  section?: string;
  notificationSent?: boolean;
  addedBy?: string;
  status?: 'active' | 'pending_change' | 'rejected';
  requestedAt?: string;
  approvedBy?: string;
  isOriginal?: boolean;
  originalScheduleId?: string;
}

interface ScheduleManagerProps {
  user: User;
  schedules: Schedule[];
  setSchedules: (schedules: Schedule[]) => void;
  onNotification?: (msg: string, type: 'success' | 'error') => void;
  onMarkAttendance?: (classId: string) => void;
}

const ScheduleManager: React.FC<ScheduleManagerProps> = ({
  user,
  schedules = [],
  setSchedules,
  onNotification,
  onMarkAttendance
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedForApproval, setSelectedForApproval] = useState<Schedule | null>(null);
  const [formData, setFormData] = useState({
    className: '',
    dept: '',
    day: 'Monday',
    period: 1,
    room: '',
    section: 'A'
  });

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const PERIODS = [
    { num: 1, time: '09:00 - 09:45' },
    { num: 2, time: '09:45 - 10:30' },
    { num: 3, time: '10:30 - 11:15' },
    { num: 4, time: '11:15 - 12:00' },
    { num: 5, time: '01:00 - 01:45' },
    { num: 6, time: '01:45 - 02:30' },
    { num: 7, time: '02:30 - 03:15' },
    { num: 8, time: '03:15 - 04:00' }
  ];
  const DEPARTMENTS = ['CSE', 'IT', 'AI&DS', 'MECH', 'CIVIL', 'EEE', 'ECE'];
  const SECTIONS = ['A', 'B', 'C'];

  const isFaculty = user?.role === 'faculty';
  const isHOD = user?.name?.toLowerCase().includes('hod');

  // Filter schedules by current user
  const mySchedules = useMemo(() => {
    if (!schedules || !user?.name) return [];
    return schedules.filter(s => s.addedBy === user.name);
  }, [schedules, user?.name]);

  // Pending change approvals for HOD
  const pendingChanges = useMemo(() => {
    if (!isHOD || !schedules) return [];
    return schedules.filter(s => s.status === 'pending_change' && s.dept === user?.dept);
  }, [schedules, isHOD, user?.dept]);

  // Active schedules (approved or original)
  const activeSchedules = useMemo(() => {
    return mySchedules.filter(s => s.status === 'active' || s.isOriginal);
  }, [mySchedules]);

  // Group schedules by day
  const schedulesByDay = useMemo(() => {
    const grouped: Record<string, Schedule[]> = {};
    DAYS.forEach(day => {
      grouped[day] = activeSchedules.filter(s => s.day === day).sort((a, b) => (a.period || 0) - (b.period || 0));
    });
    return grouped;
  }, [activeSchedules]);

  const handleAddSchedule = () => {
    if (!formData.className || !formData.dept || !formData.room) {
      alert('Please fill all fields');
      return;
    }

    // Check if this is first time schedule or editing
    const isFirstTime = !editingId;

    const newSchedule: Schedule = {
      id: editingId || Date.now().toString(),
      className: formData.className,
      dept: formData.dept,
      day: formData.day,
      period: formData.period,
      room: formData.room,
      section: formData.section,
      notificationSent: false,
      addedBy: user.name,
      status: isFirstTime ? 'active' : 'pending_change', // First time = active, Changes = pending
      requestedAt: new Date().toLocaleString(),
      isOriginal: isFirstTime, // Mark as original if first time
      approvedBy: isFirstTime ? 'Auto-Approved' : undefined
    };

    if (editingId) {
      // Editing existing schedule - create new entry with pending_change status
      setSchedules([...schedules, newSchedule]);
      onNotification?.('Schedule change submitted for HOD approval', 'success');
    } else {
      // First time - auto approve
      setSchedules([...schedules, newSchedule]);
      onNotification?.('Schedule created and activated!', 'success');
    }

    setFormData({
      className: '',
      dept: '',
      day: 'Monday',
      period: 1,
      room: '',
      section: 'A'
    });
    setShowAddModal(false);
    setEditingId(null);
  };

  const handleApproveChange = (schedule: Schedule) => {
    // Deactivate old schedule if exists
    const updatedSchedules = schedules.map(s => {
      if (s.originalScheduleId === schedule.originalScheduleId && s.isOriginal) {
        return { ...s, status: 'rejected' as const }; // Hide old one
      }
      if (s.id === schedule.id) {
        return { ...s, status: 'active' as const, approvedBy: user.name };
      }
      return s;
    });
    setSchedules(updatedSchedules);
    setShowApprovalModal(false);
    setSelectedForApproval(null);
    onNotification?.(`Schedule change approved: ${schedule.className}`, 'success');
  };

  const handleRejectChange = (schedule: Schedule) => {
    setSchedules(schedules.filter(s => s.id !== schedule.id));
    setShowApprovalModal(false);
    setSelectedForApproval(null);
    onNotification?.(`Schedule change rejected: ${schedule.className}`, 'error');
  };

  const handleEditSchedule = (schedule: Schedule) => {
    setFormData({
      className: schedule.className,
      dept: schedule.dept,
      day: schedule.day,
      period: schedule.period,
      room: schedule.room,
      section: schedule.section || 'A'
    });
    setEditingId(schedule.id);
    setShowAddModal(true);
  };

  const handleDeleteSchedule = (id: string) => {
    if (window.confirm('Are you sure? This will require HOD approval.')) {
      const schedule = schedules.find(s => s.id === id);
      if (schedule) {
        const deleteRequest: Schedule = {
          ...schedule,
          id: Date.now().toString(),
          status: 'pending_change',
          className: `[DELETE] ${schedule.className}`
        };
        setSchedules([...schedules.filter(s => s.id !== id), deleteRequest]);
        onNotification?.('Delete request sent for HOD approval', 'success');
      }
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingId(null);
    setFormData({
      className: '',
      dept: '',
      day: 'Monday',
      period: 1,
      room: '',
      section: 'A'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter mb-2">My Class Schedule</h1>
            <p className="text-sm md:text-base font-bold text-gray-500">8 Periods • Monday to Saturday</p>
          </div>
          {isFaculty && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-wider hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-200 active:scale-95 w-full sm:w-auto justify-center"
            >
              <Plus size={20} />
              Add Class
            </button>
          )}
        </div>

        {/* HOD Pending Approvals */}
        {isHOD && pendingChanges.length > 0 && (
          <div className="mb-8 bg-amber-50 border-2 border-amber-200 rounded-2xl sm:rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-black text-amber-900 mb-4 flex items-center gap-2">
              <AlertCircle size={24} />
              Pending Schedule Changes ({pendingChanges.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingChanges.map(schedule => (
                <div key={schedule.id} className="bg-white rounded-xl p-4 border-2 border-amber-200">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-black text-gray-900">{schedule.className}</h3>
                      <p className="text-sm font-bold text-gray-500">{schedule.addedBy}</p>
                    </div>
                    <span className="px-2 py-1 bg-amber-100 text-amber-700 text-[10px] font-black rounded">PENDING</span>
                  </div>
                  <div className="text-xs font-bold text-gray-600 space-y-1 mb-4">
                    <p>{schedule.day} • Period {schedule.period}</p>
                    <p>{schedule.dept} • Room {schedule.room}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedForApproval(schedule);
                        setShowApprovalModal(true);
                      }}
                      className="flex-1 px-3 py-2 bg-emerald-600 text-white rounded-lg font-black text-xs uppercase hover:bg-emerald-700 transition-all active:scale-95"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleRejectChange(schedule)}
                      className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg font-black text-xs uppercase hover:bg-red-700 transition-all active:scale-95"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Summary Stats */}
        {isFaculty && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 border-2 border-gray-100 shadow-sm">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Active Classes</p>
              <p className="text-4xl font-black text-blue-600">{activeSchedules.length}</p>
            </div>
            <div className="bg-white rounded-2xl p-6 border-2 border-gray-100 shadow-sm">
              <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Pending Changes</p>
              <p className="text-4xl font-black text-amber-600">{mySchedules.filter(s => s.status === 'pending_change').length}</p>
            </div>
          </div>
        )}

        {/* Weekly Schedule Grid */}
        {activeSchedules.length === 0 ? (
          <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-dashed border-gray-200 p-12 sm:p-16 text-center">
            <Calendar size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-black text-gray-800 mb-2">No Classes Yet</h3>
            <p className="text-gray-600 font-bold mb-6">Add your first class to get started!</p>
            {isFaculty && (
              <button
                onClick={() => setShowAddModal(true)}
                className="px-8 py-3 bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-wider hover:bg-blue-700 transition-all inline-flex items-center gap-2 shadow-lg shadow-blue-200 active:scale-95"
              >
                <Plus size={20} />
                Add Class
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-gray-100 p-6 sm:p-8 overflow-x-auto">
            <h2 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">Weekly Timetable</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="px-4 py-4 text-left font-black text-gray-700 uppercase">Period</th>
                  {DAYS.map(day => (
                    <th key={day} className="px-4 py-4 text-center font-black text-gray-700 uppercase text-xs sm:text-sm">{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERIODS.map(period => (
                  <tr key={period.num} className="border-b border-gray-200 hover:bg-blue-50 transition-colors">
                    <td className="px-4 py-4 font-black text-gray-900 whitespace-nowrap">
                      <div>P{period.num}</div>
                      <div className="text-xs text-gray-500 font-bold">{period.time}</div>
                    </td>
                    {DAYS.map(day => {
                      const classInSlot = schedulesByDay[day]?.find(s => s.period === period.num);
                      return (
                        <td key={`${day}-${period.num}`} className="px-2 sm:px-4 py-4 text-center">
                          {classInSlot ? (
                            <div className="bg-blue-100 rounded-lg p-2 border-2 border-blue-300 group cursor-pointer hover:shadow-lg transition-all">
                              <p className="font-black text-gray-900 text-xs line-clamp-2">{classInSlot.className}</p>
                              <p className="text-[10px] text-gray-600 font-bold">{classInSlot.room}</p>
                              {classInSlot.section && (
                                <p className="text-[10px] text-blue-600 font-black">SEC {classInSlot.section}</p>
                              )}
                              
                              <div className="flex gap-1 mt-2 justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                {isFaculty && user?.name === classInSlot.addedBy && (
                                  <>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        console.log('🟢 CHECKMARK CLICKED');
                                        console.log('📋 Class ID:', classInSlot.id);
                                        console.log('📚 Class Name:', classInSlot.className);
                                        console.log('🔄 Calling onMarkAttendance...');
                                        if (onMarkAttendance) {
                                          onMarkAttendance(classInSlot.id);
                                          console.log('✅ onMarkAttendance callback executed');
                                        } else {
                                          console.log('❌ ERROR: onMarkAttendance is undefined');
                                        }
                                      }}
                                      className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-all text-[10px] font-black hover:scale-110"
                                      title="Mark Attendance"
                                    >
                                      ✓
                                    </button>
                                    <button
                                      onClick={() => handleEditSchedule(classInSlot)}
                                      className="p-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-all hover:scale-110"
                                      title="Edit"
                                    >
                                      <Edit2 size={12} />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteSchedule(classInSlot.id)}
                                      className="p-1 bg-red-600 text-white rounded hover:bg-red-700 transition-all hover:scale-110"
                                      title="Delete"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </>
                                )}
                              </div>

                              {classInSlot.status === 'active' && (
                                <div className="text-[10px] text-emerald-600 font-black mt-1 flex items-center justify-center gap-1">
                                  <CheckCircle size={10} />
                                  Approved
                                </div>
                              )}
                              {!classInSlot.isOriginal && classInSlot.status === 'active' && (
                                <div className="text-[10px] text-blue-600 font-black mt-1 flex items-center justify-center gap-1">
                                  <Lock size={10} />
                                  Locked
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-gray-400 text-xs font-bold">-</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-lg p-4">
            <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-xl max-h-[95vh] overflow-y-auto p-6 sm:p-8 shadow-2xl animate-in slide-in-from-bottom sm:zoom-in-95">
              <div className="flex justify-between items-center mb-6 sticky top-0 bg-white pb-4 z-10">
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 uppercase tracking-tight">
                  {editingId ? 'Modify Class' : 'Add New Class'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-all flex-shrink-0"
                >
                  <X size={24} className="text-gray-600" />
                </button>
              </div>

              <div className="space-y-4 sm:space-y-6 mb-8">
                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Class Name *</label>
                  <input
                    type="text"
                    value={formData.className}
                    onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                    placeholder="e.g., Data Structures"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Department *</label>
                  <select
                    value={formData.dept}
                    onChange={(e) => setFormData({ ...formData, dept: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                  >
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Section (Optional)</label>
                  <select
                    value={formData.section}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                  >
                    <option value="">All Sections</option>
                    {SECTIONS.map(sec => (
                      <option key={sec} value={sec}>Section {sec}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Day *</label>
                    <select
                      value={formData.day}
                      onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                    >
                      {DAYS.map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Period *</label>
                    <select
                      value={formData.period}
                      onChange={(e) => setFormData({ ...formData, period: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                    >
                      {PERIODS.map(p => (
                        <option key={p.num} value={p.num}>P{p.num} ({p.time})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Room Number *</label>
                  <input
                    type="text"
                    value={formData.room}
                    onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                    placeholder="e.g., A101"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                  />
                </div>

                <div className={`p-4 rounded-lg border-2 ${editingId ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'}`}>
                  <p className={`text-xs font-black ${editingId ? 'text-amber-900' : 'text-blue-900'} uppercase`}>
                    {editingId ? '⚠️ Change Requires HOD Approval' : 'ℹ️ First Schedule - Auto Approved'}
                  </p>
                  <p className={`text-sm font-bold ${editingId ? 'text-amber-800' : 'text-blue-800'} mt-1`}>
                    {editingId ? 'This change will be locked after approval.' : 'This will be active immediately.'}
                  </p>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 sticky bottom-0 bg-white pt-4 border-t border-gray-200">
                <button
                  onClick={handleAddSchedule}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-black uppercase tracking-wider hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200 active:scale-95"
                >
                  <Save size={20} />
                  {editingId ? 'Request Change' : 'Create'}
                </button>
                <button
                  onClick={handleCloseModal}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-black uppercase tracking-wider hover:bg-gray-300 transition-all active:scale-95"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Approval Modal */}
        {showApprovalModal && selectedForApproval && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-lg p-4">
            <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95">
              <h2 className="text-2xl font-black text-gray-900 mb-4">Review Change Request</h2>
              
              <div className="bg-gray-50 rounded-xl p-6 mb-6 space-y-3">
                <div>
                  <p className="text-xs font-black text-gray-500 uppercase">Class</p>
                  <p className="text-lg font-black text-gray-900">{selectedForApproval.className}</p>
                </div>
                <div>
                  <p className="text-xs font-black text-gray-500 uppercase">Faculty</p>
                  <p className="text-base font-black text-gray-900">{selectedForApproval.addedBy}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-black text-gray-500 uppercase">Period</p>
                    <p className="text-base font-black text-gray-900">P{selectedForApproval.period}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-500 uppercase">Day</p>
                    <p className="text-base font-black text-gray-900">{selectedForApproval.day}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleApproveChange(selectedForApproval)}
                  className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-xl font-black uppercase tracking-wider hover:bg-emerald-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <CheckCircle size={18} />
                  Approve
                </button>
                <button
                  onClick={() => handleRejectChange(selectedForApproval)}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-black uppercase tracking-wider hover:bg-red-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <X size={18} />
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScheduleManager;
