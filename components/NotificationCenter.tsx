import React, { useState } from 'react';
import { AppNotification } from '../types';
import { 
  Bell, X, Trash2, Clock, BookOpen, Calendar, AlertCircle, 
  CheckCircle, XCircle 
} from 'lucide-react';

interface NotificationCenterProps {
  notifications: AppNotification[];
  onMarkRead: () => void;
  onDelete: (id: string) => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ 
  notifications, 
  onMarkRead, 
  onDelete 
}) => {
  const [filter, setFilter] = useState<'all' | 'timetable' | 'circular' | 'exam'>('all');

  // Filter notifications for students (only relevant types)
  const studentNotifications = notifications.filter(notif => {
    const studentRelevant = ['timetable', 'circular', 'exam', 'event'].includes(notif.docType);
    if (!studentRelevant) return false;
    
    if (filter === 'all') return true;
    if (filter === 'timetable') return notif.docType === 'timetable';
    if (filter === 'circular') return notif.docType === 'circular';
    if (filter === 'exam') return notif.docType === 'exam' || notif.docType === 'event';
    return true;
  });

  const getIcon = (docType: string) => {
    switch (docType) {
      case 'timetable':
        return <Calendar className="text-blue-600" size={20} />;
      case 'circular':
        return <AlertCircle className="text-amber-600" size={20} />;
      case 'exam':
        return <BookOpen className="text-red-600" size={20} />;
      case 'event':
        return <Calendar className="text-purple-600" size={20} />;
      default:
        return <Bell className="text-gray-600" size={20} />;
    }
  };

  const getTypeLabel = (docType: string) => {
    switch (docType) {
      case 'timetable':
        return 'TIMETABLE';
      case 'circular':
        return 'CIRCULAR';
      case 'exam':
        return 'EXAM';
      case 'event':
        return 'EVENT';
      default:
        return 'UPDATE';
    }
  };

  const getTypeBgColor = (docType: string) => {
    switch (docType) {
      case 'timetable':
        return 'bg-blue-50 border-blue-200';
      case 'circular':
        return 'bg-amber-50 border-amber-200';
      case 'exam':
        return 'bg-red-50 border-red-200';
      case 'event':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter mb-2">
            Notifications
          </h1>
          <p className="text-sm md:text-base font-bold text-gray-500">
            Timetables, circulars, exams & events
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-8">
          {[
            { id: 'all', label: 'All Updates' },
            { id: 'timetable', label: 'Timetables' },
            { id: 'circular', label: 'Circulars' },
            { id: 'exam', label: 'Exams & Events' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-4 sm:px-6 py-2 sm:py-3 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider transition-all ${
                filter === tab.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                  : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        {studentNotifications.length === 0 ? (
          <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-dashed border-gray-200 p-12 sm:p-16 text-center">
            <Bell size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-black text-gray-800 mb-2">
              No Notifications Yet
            </h3>
            <p className="text-gray-600 font-bold">Check back soon for updates!</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {studentNotifications.map(notif => (
              <div
                key={notif.id}
                className={`rounded-2xl sm:rounded-3xl border-2 p-4 sm:p-6 transition-all hover:shadow-lg ${getTypeBgColor(notif.docType)}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="flex-shrink-0 mt-1">
                      {getIcon(notif.docType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="inline-block px-3 py-1 bg-white text-gray-700 text-[10px] sm:text-xs font-black rounded-full border border-gray-200">
                          {getTypeLabel(notif.docType)}
                        </span>
                        <span className="text-xs sm:text-sm text-gray-500 font-bold flex items-center gap-1 whitespace-nowrap">
                          <Clock size={14} />
                          {notif.time}
                        </span>
                      </div>
                      <p className="text-sm sm:text-base font-bold text-gray-800 break-words">
                        {notif.message}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onDelete(notif.id)}
                    className="flex-shrink-0 p-2 hover:bg-white/50 rounded-lg transition-all"
                  >
                    <Trash2 size={18} className="text-gray-400 hover:text-red-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationCenter;
