import React, { useState, useMemo } from 'react';
import { User } from '../types';
import { Clock, Users, BookOpen, Coffee, BarChart3 } from 'lucide-react';

interface Schedule {
  id: string;
  className: string;
  dept: string;
  day: string;
  period: number;
  room: string;
  section?: string;
  addedBy?: string;
  status?: 'active' | 'pending_change' | 'rejected';
}

interface FacultyPeriodAnalyticsProps {
  user: User;
  schedules: Schedule[];
}

const FacultyPeriodAnalytics: React.FC<FacultyPeriodAnalyticsProps> = ({
  user,
  schedules
}) => {
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedPeriod, setSelectedPeriod] = useState(1);
  const [showFacultiesInPeriod, setShowFacultiesInPeriod] = useState(false);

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

  // Get active schedules only
  const activeSchedules = useMemo(() => {
    return schedules.filter(s => s.status === 'active' || !s.status);
  }, [schedules]);

  // Get all unique faculty
  const allFaculty = useMemo(() => {
    return Array.from(new Set(activeSchedules.map(s => s.addedBy))).sort();
  }, [activeSchedules]);

  // Get faculty schedule for selected day
  const facultyDaySchedule = useMemo(() => {
    const schedule: Record<string, Schedule | null> = {};
    allFaculty.forEach(faculty => {
      schedule[faculty] = {};
      PERIODS.forEach(period => {
        const classInPeriod = activeSchedules.find(
          s => s.addedBy === faculty && s.day === selectedDay && s.period === period.num
        );
        schedule[faculty][period.num] = classInPeriod || null;
      });
    });
    return schedule;
  }, [allFaculty, activeSchedules, selectedDay]);

  // Get faculty with free periods on selected day
  const facultyFreePeriods = useMemo(() => {
    const result: Record<string, number[]> = {};
    allFaculty.forEach(faculty => {
      const freePeriods = PERIODS.filter(
        period => !facultyDaySchedule[faculty][period.num]
      ).map(p => p.num);
      if (freePeriods.length > 0) {
        result[faculty] = freePeriods;
      }
    });
    return result;
  }, [allFaculty, facultyDaySchedule]);

  // Get faculty teaching in selected period
  const facultyInPeriod = useMemo(() => {
    return activeSchedules
      .filter(s => s.day === selectedDay && s.period === selectedPeriod)
      .map(s => s.addedBy);
  }, [activeSchedules, selectedDay, selectedPeriod]);

  // Get faculty with free period
  const facultyFreeinPeriod = useMemo(() => {
    return allFaculty.filter(faculty => !facultyInPeriod.includes(faculty));
  }, [allFaculty, facultyInPeriod]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter mb-2">Faculty Period Analytics</h1>
          <p className="text-sm md:text-base font-bold text-gray-500">View faculty schedules & availability</p>
        </div>

        {/* Day Selection */}
        <div className="mb-8 flex flex-wrap gap-2 sm:gap-3">
          {DAYS.map(day => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 sm:px-6 py-2 sm:py-3 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider transition-all ${
                selectedDay === day
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                  : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-300'
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Faculty Free Periods */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 sm:p-8 h-full">
              <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
                <Coffee size={24} className="text-amber-600" />
                Faculty Free Periods
              </h2>
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {Object.entries(facultyFreePeriods).length === 0 ? (
                  <p className="text-gray-500 font-bold text-center py-8">No free periods</p>
                ) : (
                  Object.entries(facultyFreePeriods).map(([faculty, periods]) => (
                    <div key={faculty} className="bg-amber-50 rounded-xl p-4 border-2 border-amber-200">
                      <p className="font-black text-gray-900 mb-2 truncate">{faculty}</p>
                      <div className="flex flex-wrap gap-2">
                        {periods.map(p => (
                          <span key={p} className="px-2 py-1 bg-amber-200 text-amber-900 text-xs font-black rounded">
                            P{p}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Center: Period Selection & Faculty View */}
          <div className="lg:col-span-2">
            {/* Period Selection Grid */}
            <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 sm:p-8 mb-8">
              <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-2">
                <Clock size={24} className="text-blue-600" />
                Select Period to View Faculty
              </h2>
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                {PERIODS.map(period => (
                  <button
                    key={period.num}
                    onClick={() => {
                      setSelectedPeriod(period.num);
                      setShowFacultiesInPeriod(true);
                    }}
                    className={`p-3 sm:p-4 rounded-lg font-black uppercase text-center transition-all ${
                      selectedPeriod === period.num && showFacultiesInPeriod
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                        : 'bg-gray-100 text-gray-700 hover:bg-blue-100'
                    }`}
                  >
                    <div className="text-lg sm:text-xl font-black">P{period.num}</div>
                    <div className="text-[10px] sm:text-xs text-gray-600 font-bold mt-1">{period.time}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Faculty in Selected Period */}
            {showFacultiesInPeriod && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Teaching */}
                <div className="bg-white rounded-2xl border-2 border-blue-200 bg-blue-50 p-6">
                  <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                    <BookOpen size={20} className="text-blue-600" />
                    Teaching ({facultyInPeriod.length})
                  </h3>
                  <div className="space-y-3">
                    {facultyInPeriod.length === 0 ? (
                      <p className="text-gray-500 font-bold">No classes</p>
                    ) : (
                      facultyInPeriod.map(faculty => {
                        const classes = activeSchedules.filter(
                          s => s.addedBy === faculty && s.day === selectedDay && s.period === selectedPeriod
                        );
                        return (
                          <div key={faculty} className="bg-white rounded-lg p-3 border-2 border-blue-300">
                            <p className="font-black text-gray-900 truncate">{faculty}</p>
                            <div className="text-xs text-gray-600 font-bold mt-2 space-y-1">
                              {classes.map(cls => (
                                <div key={cls.id}>
                                  <p className="truncate">{cls.className}</p>
                                  <p className="text-gray-500">{cls.dept} • Room {cls.room}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Free Period */}
                <div className="bg-white rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-6">
                  <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                    <Coffee size={20} className="text-emerald-600" />
                    Free Period ({facultyFreeinPeriod.length})
                  </h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {facultyFreeinPeriod.length === 0 ? (
                      <p className="text-gray-500 font-bold">All faculty busy</p>
                    ) : (
                      facultyFreeinPeriod.map(faculty => (
                        <div key={faculty} className="bg-white rounded-lg p-3 border-2 border-emerald-300">
                          <p className="font-black text-gray-900 truncate">{faculty}</p>
                          <span className="inline-block px-2 py-1 bg-emerald-200 text-emerald-700 text-xs font-black rounded mt-2">
                            AVAILABLE
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Faculty Schedule Table */}
        <div className="mt-12 bg-white rounded-2xl border-2 border-gray-100 p-6 sm:p-8 overflow-x-auto">
          <h2 className="text-2xl font-black text-gray-900 mb-6">Faculty Schedule - {selectedDay}</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="px-4 py-4 text-left font-black text-gray-700 uppercase">Faculty</th>
                {PERIODS.map(period => (
                  <th key={period.num} className="px-3 py-4 text-center font-black text-gray-700 uppercase">
                    <div>P{period.num}</div>
                    <div className="text-xs">{period.time}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allFaculty.map(faculty => (
                <tr key={faculty} className="border-b border-gray-200 hover:bg-blue-50 transition-colors">
                  <td className="px-4 py-4 font-black text-gray-900 sticky left-0 bg-inherit">{faculty}</td>
                  {PERIODS.map(period => {
                    const classSlot = activeSchedules.find(
                      s => s.addedBy === faculty && s.day === selectedDay && s.period === period.num
                    );
                    return (
                      <td key={`${faculty}-${period.num}`} className="px-3 py-4 text-center">
                        {classSlot ? (
                          <div className="bg-blue-100 rounded-lg p-2 border-2 border-blue-300">
                            <p className="font-black text-gray-900 text-[10px] line-clamp-2">{classSlot.className}</p>
                            <p className="text-[10px] text-gray-600 font-bold">{classSlot.room}</p>
                          </div>
                        ) : (
                          <div className="text-amber-600 font-black text-sm">-</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FacultyPeriodAnalytics;
