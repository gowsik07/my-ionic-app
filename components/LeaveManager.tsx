
import React, { useState } from 'react';
import { User } from '../types';
import { 
  FileText, Send, Clock, CheckCircle, XCircle, 
  AlertCircle, CalendarDays, Info, ShieldCheck, 
  Database, ArrowLeft, Plus
} from 'lucide-react';

interface LeaveRequest {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestDate: string;
}

const LeaveManager: React.FC<{ user: User }> = ({ user }) => {
  const [view, setView] = useState<'history' | 'request'>('history');
  const [requests, setRequests] = useState<LeaveRequest[]>([
    { id: '1', type: 'Medical', startDate: '2024-05-10', endDate: '2024-05-12', reason: 'Fever', status: 'approved', requestDate: '2024-05-08' }
  ]);

  const [formData, setFormData] = useState({
    type: 'Sick Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: LeaveRequest = {
      ...formData,
      id: Date.now().toString(),
      status: 'pending',
      requestDate: new Date().toISOString().split('T')[0]
    };
    setRequests([newReq, ...requests]);
    setView('history');
    alert("Leave synchronized for Administrative Approval.");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="bg-white p-12 rounded-[4rem] shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-12">
          <div>
            <h2 className="text-4xl font-black text-gray-900 uppercase tracking-tighter leading-none">LEAVE MANAGEMENT</h2>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.4em] mt-4">OFFICIAL REGISTRY • REGULATION 2021</p>
          </div>
          <div className="flex bg-gray-50 p-1.5 rounded-[2rem] border border-gray-100 shadow-inner">
            <button onClick={() => setView('history')} className={`px-8 py-3.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${view === 'history' ? 'bg-white text-blue-600 shadow-xl' : 'text-gray-400 hover:text-gray-900'}`}>MY HISTORY</button>
            <button onClick={() => setView('request')} className={`px-8 py-3.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${view === 'request' ? 'bg-white text-blue-600 shadow-xl' : 'text-gray-400 hover:text-gray-900'}`}>NEW REQUEST</button>
          </div>
        </div>

        {view === 'history' ? (
          <div className="space-y-6">
            {requests.map(req => (
              <div key={req.id} className="p-8 bg-gray-50/50 rounded-[2.5rem] border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6 group hover:bg-white hover:shadow-2xl hover:border-blue-100 transition-all">
                <div className="flex items-center gap-6">
                  <div className={`p-5 rounded-[1.5rem] ${req.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    <CalendarDays size={28} />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-gray-900 uppercase tracking-tighter">{req.type}</h4>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">{req.startDate} to {req.endDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <span className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {req.status}
                  </span>
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-gray-300 group-hover:text-blue-600 shadow-sm">
                    <Info size={20} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8 animate-in slide-in-from-bottom-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Type of Leave</label>
                <select className="w-full px-8 py-5 rounded-[2rem] bg-gray-50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-xs font-black uppercase tracking-widest" value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                  <option>Sick Leave</option>
                  <option>On-Duty (OD)</option>
                  <option>Causal Leave</option>
                  <option>Emergency</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Timeline</label>
                <div className="flex gap-4">
                  <input type="date" className="flex-1 px-8 py-5 rounded-[2rem] bg-gray-50 border-none text-[10px] font-black uppercase" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} required />
                  <input type="date" className="flex-1 px-8 py-5 rounded-[2rem] bg-gray-50 border-none text-[10px] font-black uppercase" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} required />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Reason (Institutional Record)</label>
              <textarea className="w-full px-8 py-5 rounded-[2.5rem] bg-gray-50 border-none text-sm h-40 resize-none focus:ring-4 focus:ring-blue-500/10 outline-none placeholder:text-gray-300 font-bold" placeholder="Explain the context of your leave request..." value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} required />
            </div>
            <button type="submit" className="w-full py-8 bg-[#0a0f18] text-white rounded-[2.5rem] font-black uppercase tracking-[0.4em] text-[12px] shadow-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-6">
              <Database size={22} /> COMMIT LEAVE DATA
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default LeaveManager;
