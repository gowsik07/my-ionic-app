
// DO NOT add any new files, classes, or namespaces.
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { User, Note, NoteStatus, Student, DownloadRecord } from '../types';
import { 
  Download, CheckCircle, FileText, Upload, 
  Search, BookOpen, Eye, X, Activity, 
  BarChart3, Users, UserCheck, UserX, 
  TrendingUp, FileUp, BarChart2, PieChart, 
  ListOrdered, Fingerprint, Calendar, Clock,
  ShieldCheck, ShieldAlert, Lock, Zap, Maximize2,
  Filter, Send, Info, FileDown
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

interface NotesProps {
  user: User;
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
  students: Student[];
  onUploadNotification: (msg: string) => void;
  onVettingNotification: (msg: string, status: NoteStatus) => void;
}

const DEPARTMENTS = ['CSE', 'IT', 'AI&DS', 'MECH', 'CIVIL'];
const UNITS = ['All', '1', '2', '3', '4', '5'];

const Notes: React.FC<NotesProps> = ({ user, notes, setNotes, students, onUploadNotification, onVettingNotification }) => {
  const [activeView, setActiveView] = useState<'browse' | 'upload' | 'admin_queue'>('browse');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUnit, setFilterUnit] = useState('All');
  const [analyticsTab, setAnalyticsTab] = useState<'census' | 'log'>('census');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  const isFaculty = user?.role === 'faculty';
  const isStudent = user?.role === 'student';

  const initialFilter = (isStudent || isFaculty) ? (user.dept || 'All') : 'All';
  const [filterDept, setFilterDept] = useState(initialFilter);
  
  const [previewNote, setPreviewNote] = useState<Note | null>(null);
  const [analyticsNoteId, setAnalyticsNoteId] = useState<string | null>(null);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    subjectCode: '',
    department: user?.dept || 'CSE',
    year: 1,
    semester: 1,
    unit: 1,
    content: ''
  });

  const resetForm = () => {
    setEditingNoteId(null);
    setSelectedFile(null);
    setFormData({ 
      title: '', 
      subjectCode: '', 
      department: user.dept || 'CSE', 
      year: 1, 
      semester: 1, 
      unit: 1, 
      content: '' 
    });
  };

  const pendingNotes = useMemo(() => notes.filter(n => n.status === 'pending'), [notes]);

  useEffect(() => {
    if (activeView === 'admin_queue' && pendingNotes.length > 0 && !selectedReviewId) {
      setSelectedReviewId(pendingNotes[0].id);
    }
  }, [activeView, pendingNotes, selectedReviewId]);

  const analyticsNote = useMemo(() => 
    notes.find(n => n.id === analyticsNoteId), [notes, analyticsNoteId]
  );

  const handleDownload = (note: Note) => {
    if (isStudent) {
      const identifier = (user.regNo || user.username).toUpperCase().trim();
      const timestamp = new Date().toISOString();
      const record: DownloadRecord = {
        regNo: identifier,
        studentName: user.name,
        timestamp: timestamp
      };

      setNotes(prev => prev.map(n => {
        if (n.id === note.id) {
          const alreadyDownloaded = n.downloadedBy.includes(identifier);
          return {
            ...n,
            downloadCount: alreadyDownloaded ? n.downloadCount : n.downloadCount + 1,
            downloadedBy: alreadyDownloaded ? n.downloadedBy : [...n.downloadedBy, identifier],
            downloadRecords: [...(n.downloadRecords || []), record]
          };
        }
        return n;
      }));
    }

    if (note.fileUrl && note.fileUrl !== '#') {
      const link = document.createElement('a');
      link.href = note.fileUrl;
      link.download = note.fileName || `${note.title}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (note.fileUrl === '#') {
      alert(`Secure download simulation for: ${note.fileName || note.title}.`);
    }
  };

  const analyticsData = useMemo(() => {
    if (!analyticsNote) return [];
    
    return DEPARTMENTS.map(dept => {
      const deptStudents = students.filter(s => s.dept === dept);
      const downloadedCount = deptStudents.filter(s => {
        const sRegNo = (s.regNo || '').toUpperCase().trim();
        return (analyticsNote.downloadedBy || []).some(id => id.toUpperCase().trim() === sRegNo);
      }).length;

      return {
        name: dept,
        Obtained: downloadedCount,
        Pending: deptStudents.length - downloadedCount
      };
    });
  }, [analyticsNote, students]);

  const filteredNotes = useMemo(() => {
    if (!notes) return [];
    return notes.filter(n => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = n.title.toLowerCase().includes(q) || 
                          n.subjectCode.toLowerCase().includes(q) ||
                          n.author.toLowerCase().includes(q);
      
      const matchesDept = filterDept === 'All' || n.department === filterDept;
      const matchesUnit = filterUnit === 'All' || n.unit === parseInt(filterUnit);
      
      if (isStudent) {
        return matchesSearch && matchesUnit && n.department === user.dept && n.status === 'approved';
      }

      const isVisible = isAdmin || n.status === 'approved' || (isFaculty && n.author === user.name);
      return matchesSearch && matchesDept && matchesUnit && isVisible;
    });
  }, [notes, searchQuery, filterDept, filterUnit, user, isAdmin, isFaculty, isStudent]);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile && !formData.content) {
      alert('Official PDF attachment required.');
      return;
    }

    if (editingNoteId) {
      setNotes(prev => prev.map(n => n.id === editingNoteId ? {
        ...n,
        ...formData,
        status: 'pending',
        fileName: selectedFile?.name || n.fileName,
        fileUrl: selectedFile ? URL.createObjectURL(selectedFile) : n.fileUrl
      } : n));
      setEditingNoteId(null);
      onUploadNotification(`Faculty updated the note: ${formData.title}. Re-vetting required.`);
    } else {
      const newNote: Note = {
        ...formData,
        id: Date.now().toString(),
        subjectName: formData.title,
        author: user.name,
        date: new Date().toISOString().split('T')[0],
        status: 'pending',
        downloadCount: 0,
        downloadedBy: [],
        downloadRecords: [],
        version: 1,
        fileName: selectedFile?.name,
        fileSize: selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : 'Textual Abstract',
        fileUrl: selectedFile ? URL.createObjectURL(selectedFile) : '#',
        content: formData.content || "Attached PDF documentation"
      };
      setNotes(prev => [newNote, ...prev]);
      onUploadNotification(`New material published by ${user.name}: ${formData.title}`);
    }
    
    setActiveView('browse');
    resetForm();
  };

  const updateStatus = (id: string, status: NoteStatus, feedback?: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { 
      ...n, 
      status, 
      rejectionReason: status === 'rejected' ? feedback : n.rejectionReason 
    } : n));
    onVettingNotification(`Status updated for note ${id}`, status);
    setSelectedReviewId(null);
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-24">
      <div className="bg-white p-12 rounded-[4rem] shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
        <div className="flex items-center gap-6">
           <div className="w-16 h-16 bg-blue-600 rounded-[1.8rem] flex items-center justify-center text-white shadow-xl shadow-blue-100">
             <BookOpen size={32} />
           </div>
           <div>
             <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none">Mountzion Repository</h2>
             <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.4em] mt-3">Course Material Auditing Hub</p>
           </div>
        </div>
        
        <div className="flex flex-wrap gap-3 p-2 bg-gray-50/50 rounded-[2.5rem] border border-gray-100 shadow-inner">
          <button onClick={() => setActiveView('browse')} className={`px-10 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'browse' ? 'bg-white text-blue-600 shadow-2xl' : 'text-gray-400 hover:text-gray-900'}`}>DIRECTORY</button>
          {isFaculty && (
            <button onClick={() => { setActiveView('upload'); resetForm(); }} className={`px-10 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeView === 'upload' ? 'bg-white text-blue-600 shadow-2xl' : 'text-gray-400 hover:text-gray-900'}`}>PUBLISH</button>
          )}
          {isAdmin && (
            <button onClick={() => setActiveView('admin_queue')} className={`px-10 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all relative ${activeView === 'admin_queue' ? 'bg-red-600 text-white shadow-2xl' : 'text-red-600 hover:bg-red-50'}`}>VETTING {pendingNotes.length > 0 && <span className="absolute -top-1 -right-1 bg-white text-red-600 text-[8px] w-6 h-6 rounded-full flex items-center justify-center font-black border border-red-600 shadow-xl">{pendingNotes.length}</span>}</button>
          )}
        </div>
      </div>

      {activeView === 'browse' && (
        <div className="space-y-12">
          <div className="bg-white p-10 rounded-[3.5rem] shadow-sm border border-gray-100 flex flex-col gap-10">
             <div className="flex flex-col lg:flex-row gap-8 items-center w-full">
                <div className="flex-1 w-full relative">
                   <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-300" size={24} />
                   <input 
                      type="text" 
                      placeholder="SEARCH BY SUBJECT, CODE, OR FACULTY..." 
                      className="w-full pl-20 pr-8 py-6 rounded-[2.5rem] bg-gray-50/50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-xs font-black uppercase tracking-widest placeholder:text-gray-300 transition-all"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                   />
                </div>
                
                <div className="flex items-center gap-4 bg-gray-50/50 p-2 rounded-[2rem] border border-gray-100">
                    <div className="p-3 bg-white rounded-xl shadow-sm"><Filter size={18} className="text-blue-600" /></div>
                    <div className="flex gap-1 pr-2">
                       {UNITS.map(u => (
                         <button 
                           key={u}
                           onClick={() => setFilterUnit(u)}
                           className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterUnit === u ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-blue-600'}`}
                         >
                           {u === 'All' ? 'ALL UNITS' : `U${u}`}
                         </button>
                       ))}
                    </div>
                </div>
             </div>

             {!isStudent && (
               <div className="flex flex-wrap justify-center gap-3 pt-6 border-t border-gray-50">
                  <button 
                    onClick={() => setFilterDept('All')}
                    className={`px-10 py-4.5 rounded-[1.8rem] text-[10px] font-black uppercase tracking-widest transition-all border-2 ${filterDept === 'All' ? 'bg-blue-600 text-white border-blue-600 shadow-2xl' : 'bg-white border-gray-100 text-gray-400 hover:text-blue-600'}`}
                  >
                    ALL DEPTS
                  </button>
                  {DEPARTMENTS.map(d => (
                    <button 
                      key={d}
                      onClick={() => setFilterDept(d)}
                      disabled={isFaculty && user.dept !== d}
                      className={`px-10 py-4.5 rounded-[1.8rem] text-[10px] font-black uppercase tracking-widest transition-all border-2 ${filterDept === d ? 'bg-blue-600 text-white border-blue-600 shadow-2xl' : 'bg-white border-gray-100 text-gray-400 hover:text-blue-600 disabled:opacity-20'}`}
                    >
                      {d}
                    </button>
                  ))}
               </div>
             )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {filteredNotes.map(note => (
              <div key={note.id} className={`bg-white p-12 rounded-[4.5rem] shadow-sm border transition-all group flex flex-col h-full relative overflow-hidden ${note.status === 'rejected' ? 'border-red-100' : 'border-gray-50 hover:shadow-2xl hover:-translate-y-3'}`}>
                <div className="flex justify-between items-start mb-12">
                  <div className={`p-6 rounded-[2rem] ${note.status === 'approved' ? 'bg-blue-50 text-blue-600 shadow-blue-100' : 'bg-amber-50 text-amber-600 shadow-amber-100'}`}>
                    <FileText size={40} />
                  </div>
                  <div className="flex flex-col items-end gap-3">
                     <span className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest ${note.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                        {note.status === 'approved' ? 'Verified' : 'Pending'}
                     </span>
                     <div className="px-5 py-1.5 bg-gray-50 text-gray-400 rounded-full text-[9px] font-black uppercase tracking-widest border border-gray-100">
                        UNIT {note.unit}
                     </div>
                  </div>
                </div>

                <div className="space-y-4 mb-12 flex-1">
                   <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none group-hover:text-blue-600 transition-colors">
                     {note.title}
                   </h3>
                   <div className="flex items-center gap-4">
                      <span className="text-[11px] font-black text-blue-500 uppercase tracking-widest">{note.subjectCode}</span>
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-200"></div>
                      <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest truncate max-w-[180px]">{note.department}</span>
                   </div>

                   {(isAdmin || (isFaculty && note.author === user.name)) && note.status === 'approved' && (
                     <button 
                        onClick={() => { setAnalyticsNoteId(note.id); setAnalyticsTab('census'); }}
                        className="mt-8 flex items-center gap-3 px-6 py-3 bg-indigo-50 text-indigo-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                     >
                        <Activity size={14} /> Audit & Reach Analytics
                     </button>
                   )}
                </div>

                <div className="mt-auto pt-10 border-t border-gray-50 flex justify-between items-center">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-50 rounded-[1.2rem] flex items-center justify-center text-[12px] font-black text-gray-400 shadow-inner">
                         {note.author.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                         <span className="text-[11px] font-black text-gray-900 uppercase tracking-tight leading-none">{note.author}</span>
                         <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-2">{new Date(note.date).toLocaleDateString()}</span>
                      </div>
                   </div>
                   <div className="flex gap-3">
                      <button onClick={() => setPreviewNote(note)} className="p-5 bg-gray-50 text-gray-400 rounded-[1.5rem] hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-90" title="Preview Source"><Eye size={22} /></button>
                      {note.status === 'approved' && (
                         <button onClick={() => handleDownload(note)} className="p-5 bg-gray-900 text-white rounded-[1.5rem] hover:bg-blue-600 transition-all shadow-xl active:scale-90" title="Secure Download"><Download size={22} /></button>
                      )}
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Modal */}
      {analyticsNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/70 backdrop-blur-2xl p-6 animate-in fade-in duration-500">
           <div className="bg-white rounded-[5.5rem] w-full max-w-7xl h-[94vh] shadow-2xl overflow-hidden flex flex-col border border-white/20">
              <div className="bg-indigo-950 p-14 flex flex-col md:flex-row justify-between items-start md:items-center text-white shrink-0 shadow-2xl relative z-10 gap-8">
                  <div className="flex items-center gap-12">
                      <div className="p-6 bg-indigo-600 rounded-[2.2rem] shadow-2xl shadow-indigo-500/20"><BarChart3 size={44} /></div>
                      <div>
                          <h3 className="text-5xl font-black uppercase tracking-tighter leading-none">{analyticsNote.title} Reach</h3>
                          <p className="text-[12px] text-white/30 font-black uppercase tracking-[0.5em] mt-6 italic">Secure Institutional Analytics • Regulatory Audit</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-8 w-full md:w-auto">
                      <div className="flex p-2 bg-white/5 rounded-[2.5rem] border border-white/10 shadow-inner w-full md:w-auto justify-center">
                         <button onClick={() => setAnalyticsTab('census')} className={`px-10 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all ${analyticsTab === 'census' ? 'bg-white text-indigo-950 shadow-2xl' : 'text-white/40 hover:bg-white/5'}`}>CENSUS</button>
                         <button onClick={() => setAnalyticsTab('log')} className={`px-10 py-4 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all ${analyticsTab === 'log' ? 'bg-white text-indigo-950 shadow-2xl' : 'text-white/40 hover:bg-white/5'}`}>AUDIT LOG</button>
                      </div>
                      <button onClick={() => setAnalyticsNoteId(null)} className="p-6 bg-white/5 hover:bg-white/10 rounded-[2.2rem] transition-all"><X size={32}/></button>
                  </div>
              </div>
              <div className="flex-1 overflow-y-auto p-16 bg-gray-50/50">
                 {analyticsTab === 'census' ? (
                   <div className="space-y-16">
                      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                         {/* Fix: Type casting or mapping fixed to render ReactNodes instead of raw array objects */}
                         {[
                           { l: 'Total Reach', v: analyticsNote.downloadCount, i: <TrendingUp size={24}/>, c: 'text-emerald-600' },
                           { l: 'Verified Access', v: analyticsNote.downloadedBy.length, i: <UserCheck size={24}/>, c: 'text-blue-600' }
                         ].map((item, idx) => (
                           <div key={idx} className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
                             <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-gray-50 ${item.c || 'text-gray-400'}`}>
                                {item.i}
                             </div>
                             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{item.l}</p>
                             <p className="text-3xl font-black text-gray-900 tracking-tighter">{item.v}</p>
                           </div>
                         ))}
                      </div>
                      <div className="bg-white p-12 rounded-[4rem] border border-gray-100 shadow-sm h-[400px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analyticsData}>
                               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                               <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900}} dy={10} />
                               <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900}} />
                               <Tooltip contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                               <Legend verticalAlign="top" align="right" />
                               <Bar dataKey="Obtained" fill="#4f46e5" radius={[10, 10, 0, 0]} barSize={40} />
                               <Bar dataKey="Pending" fill="#e2e8f0" radius={[10, 10, 0, 0]} barSize={40} />
                            </BarChart>
                         </ResponsiveContainer>
                      </div>
                   </div>
                 ) : (
                   <div className="bg-white rounded-[3rem] border border-gray-100 overflow-hidden shadow-sm">
                      <table className="w-full text-left">
                         <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                               <th className="p-8 text-[10px] font-black text-gray-400 uppercase tracking-widest">Student</th>
                               <th className="p-8 text-[10px] font-black text-gray-400 uppercase tracking-widest">Registration No</th>
                               <th className="p-8 text-[10px] font-black text-gray-400 uppercase tracking-widest">Timestamp</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-50">
                            {analyticsNote.downloadRecords.length > 0 ? analyticsNote.downloadRecords.map((record, idx) => (
                               <tr key={idx} className="hover:bg-gray-50/50">
                                  <td className="p-8 font-bold text-gray-900">{record.studentName}</td>
                                  <td className="p-8 font-black text-blue-600 text-xs">{record.regNo}</td>
                                  <td className="p-8 text-[10px] text-gray-400 font-bold">{new Date(record.timestamp).toLocaleString()}</td>
                               </tr>
                            )) : (
                               <tr>
                                  <td colSpan={3} className="p-20 text-center text-gray-300 font-black uppercase tracking-widest text-xs">No download records found</td>
                               </tr>
                            )}
                         </tbody>
                      </table>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/60 backdrop-blur-xl p-6 animate-in fade-in duration-300">
           <div className="bg-white rounded-[4rem] w-full max-w-4xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col border border-white/20">
              <div className="bg-gray-900 p-10 flex justify-between items-center text-white shrink-0 shadow-2xl">
                 <div className="flex items-center gap-6">
                    <div className="p-5 bg-blue-600 rounded-[1.5rem] shadow-xl"><FileText size={32} /></div>
                    <div>
                       <h3 className="text-2xl font-black uppercase tracking-tighter leading-none">{previewNote.title}</h3>
                       <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.4em] mt-3">Document Abstract Viewer</p>
                    </div>
                 </div>
                 <button onClick={() => setPreviewNote(null)} className="p-6 bg-white/5 hover:bg-white/10 rounded-2xl transition-all"><X size={28}/></button>
              </div>
              <div className="flex-1 overflow-y-auto p-12 bg-gray-50/50">
                 <div className="bg-white p-12 rounded-[3rem] shadow-sm border border-gray-100 prose prose-blue max-w-none">
                    <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-6">Material Context</h4>
                    <div className="text-gray-700 font-medium leading-relaxed whitespace-pre-wrap">{previewNote.content}</div>
                 </div>
              </div>
              <div className="p-10 bg-white border-t shrink-0 flex justify-end gap-4">
                 <button onClick={() => setPreviewNote(null)} className="px-10 py-5 bg-gray-100 text-gray-400 rounded-[2rem] text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-all">Dismiss</button>
                 {previewNote.status === 'approved' && (
                    <button onClick={() => handleDownload(previewNote)} className="px-12 py-5 bg-gray-900 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-widest shadow-2xl hover:bg-blue-600 transition-all flex items-center gap-3"><Download size={18}/> Download Source</button>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Upload View */}
      {activeView === 'upload' && isFaculty && (
        <div className="max-w-4xl mx-auto bg-white p-16 rounded-[4.5rem] shadow-sm border border-gray-100 animate-in slide-in-from-bottom-12">
           <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tighter mb-10 flex items-center gap-6">
             <Upload className="text-blue-600" size={36} /> {editingNoteId ? 'Update Repository Asset' : 'Publish Course Material'}
           </h3>
           <form onSubmit={handleUpload} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Subject Nomenclature</label>
                    <input type="text" placeholder="e.g. Unit 2: Trees and Graphs" className="w-full px-8 py-5 rounded-[2rem] bg-gray-50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-xs font-black uppercase tracking-widest transition-all shadow-inner" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Subject Code</label>
                    <input type="text" placeholder="e.g. CS3301" className="w-full px-8 py-5 rounded-[2rem] bg-gray-50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-xs font-black uppercase tracking-widest transition-all shadow-inner" value={formData.subjectCode} onChange={(e) => setFormData({...formData, subjectCode: e.target.value})} required />
                 </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Unit</label>
                    <select className="w-full px-8 py-5 rounded-[2rem] bg-gray-50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-xs font-black uppercase tracking-widest shadow-inner cursor-pointer" value={formData.unit} onChange={(e) => setFormData({...formData, unit: parseInt(e.target.value)})}>
                       {[1, 2, 3, 4, 5].map(u => <option key={u} value={u}>Unit {u}</option>)}
                    </select>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Year</label>
                    <select className="w-full px-8 py-5 rounded-[2rem] bg-gray-50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-xs font-black uppercase tracking-widest shadow-inner cursor-pointer" value={formData.year} onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}>
                       {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                    </select>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Semester</label>
                    <select className="w-full px-8 py-5 rounded-[2rem] bg-gray-50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-xs font-black uppercase tracking-widest shadow-inner cursor-pointer" value={formData.semester} onChange={(e) => setFormData({...formData, semester: parseInt(e.target.value)})}>
                       {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                    </select>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Domain</label>
                    <select className="w-full px-8 py-5 rounded-[2rem] bg-gray-50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-xs font-black uppercase tracking-widest shadow-inner cursor-pointer" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})}>
                       {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                 </div>
              </div>
              <div className="space-y-3">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Secure PDF Attachment</label>
                 <div onClick={() => fileInputRef.current?.click()} className={`h-40 rounded-[2.5rem] border-4 border-dashed transition-all flex flex-col items-center justify-center cursor-pointer ${selectedFile ? 'border-blue-600 bg-blue-50' : 'border-gray-100 hover:border-blue-200 bg-gray-50'}`}>
                    <input type="file" className="hidden" ref={fileInputRef} onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                    {selectedFile ? (
                       <>
                          <CheckCircle className="text-blue-600 mb-2" size={32} />
                          <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest">{selectedFile.name}</p>
                          <p className="text-[8px] text-blue-400 font-bold uppercase mt-1">{(selectedFile.size / 1024).toFixed(1)} KB • READY</p>
                       </>
                    ) : (
                       <>
                          <FileUp className="text-gray-200 mb-2" size={40} />
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Institutional PDF</p>
                       </>
                    )}
                 </div>
              </div>
              <div className="space-y-3">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Textual Abstract (Optional)</label>
                 <textarea placeholder="Provide key points or summary of the material..." className="w-full px-8 py-6 rounded-[2.5rem] bg-gray-50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold h-32 resize-none transition-all placeholder:text-gray-300 shadow-inner" value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} />
              </div>
              <button type="submit" className="w-full py-8 bg-[#0a0f18] text-white rounded-[2.5rem] font-black uppercase tracking-[0.5em] text-[12px] shadow-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-6 active:scale-95">
                 <Send size={22} /> {editingNoteId ? 'RE-SYNC REPOSITORY' : 'COMMIT TO VETTING QUEUE'}
              </button>
           </form>
        </div>
      )}

      {activeView === 'admin_queue' && isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 min-h-[70vh]">
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white p-10 rounded-[3.5rem] border border-gray-100 shadow-sm">
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-4 mb-2">
                    <ShieldCheck className="text-red-500" size={24} /> Review Matrix
                </h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{pendingNotes.length} materials requiring verification</p>
            </div>
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {pendingNotes.length > 0 ? pendingNotes.map(note => (
                <button key={note.id} onClick={() => setSelectedReviewId(note.id)} className={`w-full text-left p-8 rounded-[3rem] border transition-all duration-300 ${selectedReviewId === note.id ? 'bg-gray-900 border-gray-900 text-white shadow-2xl scale-[1.02]' : 'bg-white border-gray-100 text-gray-800 hover:border-blue-200'}`}>
                  <h4 className="font-black text-sm truncate uppercase tracking-tight">{note.title}</h4>
                  <p className={`text-[9px] font-bold uppercase mt-2 ${selectedReviewId === note.id ? 'text-white/50' : 'text-gray-400'}`}>{note.department} • By {note.author}</p>
                </button>
              )) : (
                <div className="bg-white p-20 rounded-[3.5rem] border border-dashed border-gray-100 text-center flex flex-col items-center justify-center h-full">
                   <CheckCircle size={64} className="text-gray-100 mb-6" />
                   <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Queue Clear</p>
                </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-8">
            {selectedReviewId ? (
               <div className="bg-white rounded-[4.5rem] border border-gray-100 shadow-2xl h-full flex flex-col overflow-hidden animate-in slide-in-from-right-12 duration-500">
                  <div className="bg-gray-900 p-12 flex justify-between items-center text-white shrink-0">
                     <div className="flex items-center gap-8">
                        <div className="p-6 bg-blue-600 rounded-[2rem] shadow-xl"><ShieldCheck size={36} /></div>
                        <div>
                           <h3 className="text-3xl font-black uppercase tracking-tighter leading-none">{notes.find(n => n.id === selectedReviewId)?.title}</h3>
                           <p className="text-[11px] text-white/30 font-black uppercase tracking-[0.5em] mt-5 italic">Institutional Quality Audit</p>
                        </div>
                     </div>
                  </div>
                  <div className="flex-1 p-16 overflow-y-auto space-y-12">
                     <div className="p-12 bg-gray-50/50 rounded-[3rem] border border-gray-100">
                        <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] mb-10 flex items-center gap-4"><Info size={24}/> CONTENT AUDIT</h4>
                        <p className="text-xl font-bold text-gray-700 italic leading-relaxed">"{notes.find(n => n.id === selectedReviewId)?.content}"</p>
                     </div>
                     <div className="flex gap-10">
                        <div className="flex-1 p-10 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Meta Signature</p>
                           <p className="text-sm font-black text-gray-900 uppercase">{notes.find(n => n.id === selectedReviewId)?.subjectCode}</p>
                           <p className="text-[9px] text-gray-400 font-bold mt-2 uppercase">Verified Subject Code</p>
                        </div>
                        <div className="flex-1 p-10 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
                           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Source Ownership</p>
                           <p className="text-sm font-black text-gray-900 uppercase">{notes.find(n => n.id === selectedReviewId)?.author}</p>
                           <p className="text-[9px] text-gray-400 font-bold mt-2 uppercase">Authorized Faculty</p>
                        </div>
                     </div>
                  </div>
                  <div className="p-12 bg-white border-t shrink-0 flex gap-8">
                     <button onClick={() => updateStatus(selectedReviewId, 'approved')} className="flex-[2] py-10 bg-gray-900 text-white rounded-[3rem] font-black uppercase tracking-[0.5em] text-[14px] shadow-2xl hover:bg-emerald-600 transition-all active:scale-95 flex items-center justify-center gap-6"><CheckCircle size={24} /> AUTHORIZE MATERIAL</button>
                     <button onClick={() => updateStatus(selectedReviewId, 'rejected')} className="flex-1 py-10 bg-white text-red-600 border border-red-200 rounded-[3rem] font-black uppercase tracking-[0.5em] text-[14px] hover:bg-red-600 hover:text-white transition-all shadow-sm active:scale-95">DECLINE</button>
                  </div>
               </div>
            ) : (
               <div className="bg-white rounded-[4.5rem] border-2 border-dashed border-gray-100 flex flex-col items-center justify-center p-24 text-center h-full opacity-40">
                  <ShieldAlert size={80} className="text-gray-100 mb-10" />
                  <p className="text-[11px] font-black text-gray-300 uppercase tracking-[0.6em]">Select Material for Verification</p>
               </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;
