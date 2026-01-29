import React, { useState, useMemo } from 'react';
import { User, AcademicDoc } from '../types';
import { Upload, Download, Trash2, Eye, Clock, MapPin, Users, CheckCircle, AlertCircle, FileUp, Filter } from 'lucide-react';

interface TimetableManagerProps {
  user: User;
  docs: AcademicDoc[];
  setDocs: (docs: AcademicDoc[]) => void;
  onUploadNotification: (msg: string) => void;
  onVettingNotification: (msg: string, status: 'approved' | 'rejected') => void;
}

const TimetableManager: React.FC<TimetableManagerProps> = ({
  user,
  docs,
  setDocs,
  onUploadNotification,
  onVettingNotification
}) => {
  const [filterDept, setFilterDept] = useState<string>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadScope, setUploadScope] = useState<'dept' | 'class'>('dept');
  const [selectedDept, setSelectedDept] = useState(user.dept);
  const [selectedClass, setSelectedClass] = useState<string>('');

  const isFaculty = user.role === 'faculty';
  const isHOD = user.name.toLowerCase().includes('hod');
  const isAdmin = user.role === 'admin' || user.role === 'super_admin';

  const relevantTimetables = useMemo(() => {
    return docs.filter(doc => {
      if (doc.type !== 'academic' || doc.subType !== 'Timetable') return false;
      
      if (isFaculty && !isHOD) {
        // Faculty see their own dept timetables only
        return doc.dept === user.dept;
      }
      
      if (filterDept === 'all') return true;
      return doc.dept === filterDept;
    });
  }, [docs, filterDept, isFaculty, user.dept, isHOD]);

  const handleUploadTimetable = () => {
    if (!selectedDept) {
      alert('Please select a department');
      return;
    }

    const newDoc: AcademicDoc = {
      id: Date.now().toString(),
      title: `${selectedDept} Semester Timetable`,
      type: 'academic',
      subType: 'Timetable',
      dept: selectedDept,
      uploadedBy: user.name,
      date: new Date().toLocaleDateString(),
      status: isAdmin ? 'approved' : 'pending',
      fileUrl: '#',
      viewCount: 0
    };

    setDocs(prev => [newDoc, ...prev]);
    setShowUploadModal(false);
    onUploadNotification(`${user.name} uploaded ${newDoc.title}`);
  };

  const handleApproveTimetable = (docId: string) => {
    setDocs(prev => prev.map(doc => 
      doc.id === docId ? { ...doc, status: 'approved' as const } : doc
    ));
    const doc = docs.find(d => d.id === docId);
    if (doc) {
      onVettingNotification(`${doc.title} approved by ${user.name}`, 'approved');
    }
  };

  const handleRejectTimetable = (docId: string) => {
    setDocs(prev => prev.filter(doc => doc.id !== docId));
    const doc = docs.find(d => d.id === docId);
    if (doc) {
      onVettingNotification(`${doc.title} rejected by ${user.name}`, 'rejected');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter mb-2">Timetables</h1>
            <p className="text-sm md:text-base font-bold text-gray-500">Manage class schedules & periods</p>
          </div>
          {(isFaculty || isHOD || isAdmin) && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-wider hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-200 active:scale-95"
            >
              <FileUp size={20} />
              <span>Publish Timetable</span>
            </button>
          )}
        </div>

        {/* Filter */}
        {(isHOD || isAdmin) && (
          <div className="mb-8 flex flex-wrap gap-2">
            {['all', 'CSE', 'IT', 'AI&DS', 'MECH', 'CIVIL'].map(dept => (
              <button
                key={dept}
                onClick={() => setFilterDept(dept)}
                className={`px-4 py-2 rounded-lg font-black text-xs uppercase tracking-wider transition-all ${
                  filterDept === dept
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-300'
                }`}
              >
                {dept === 'all' ? 'All Departments' : dept}
              </button>
            ))}
          </div>
        )}

        {/* Timetables Grid */}
        {relevantTimetables.length === 0 ? (
          <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-dashed border-gray-200 p-12 sm:p-16 text-center">
            <Clock size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-black text-gray-800 mb-2">No Timetables Yet</h3>
            <p className="text-gray-600 font-bold">{isFaculty ? 'Your faculty can publish timetables here' : 'Upload a timetable to get started'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relevantTimetables.map(doc => (
              <div key={doc.id} className="bg-white rounded-2xl sm:rounded-3xl border-2 border-gray-100 hover:border-blue-300 p-6 sm:p-8 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                      <Clock className="text-blue-600" size={24} />
                    </div>
                    <div>
                      <p className="text-xs font-black text-blue-600 uppercase tracking-wider">DEPARTMENT</p>
                      <p className="text-lg font-black text-gray-900">{doc.dept}</p>
                    </div>
                  </div>
                  {doc.status === 'approved' && (
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-black rounded-full">LIVE</span>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-black text-gray-900 mb-2 tracking-tight">{doc.title}</h3>
                <p className="text-xs md:text-sm font-bold text-gray-500 mb-6">By {doc.uploadedBy} • {doc.date}</p>

                <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
                  <Eye size={18} className="text-gray-600" />
                  <span className="text-sm font-bold text-gray-700">{doc.viewCount} views</span>
                </div>

                {(isHOD || isAdmin) && doc.status === 'pending' && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApproveTimetable(doc.id)}
                      className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-lg font-black text-xs uppercase tracking-wider hover:bg-emerald-700 transition-all active:scale-95"
                    >
                      <CheckCircle size={16} className="inline mr-2" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleRejectTimetable(doc.id)}
                      className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg font-black text-xs uppercase tracking-wider hover:bg-red-700 transition-all active:scale-95"
                    >
                      <AlertCircle size={16} className="inline mr-2" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-lg p-4">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95">
              <h3 className="text-2xl font-black text-gray-900 mb-6">Publish Timetable</h3>

              <div className="mb-6">
                <label className="block text-sm font-black text-gray-700 mb-3 uppercase tracking-wider">Department</label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl font-bold focus:border-blue-600 focus:outline-none"
                >
                  <option value="CSE">CSE</option>
                  <option value="IT">IT</option>
                  <option value="AI&DS">AI&DS</option>
                  <option value="MECH">MECH</option>
                  <option value="CIVIL">CIVIL</option>
                </select>
              </div>

              <div className="flex gap-4 mb-8">
                <button
                  onClick={handleUploadTimetable}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-black uppercase tracking-wider hover:bg-blue-700 transition-all active:scale-95"
                >
                  Publish
                </button>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-black uppercase tracking-wider hover:bg-gray-300 transition-all active:scale-95"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimetableManager;