
import React, { useState, useEffect, useRef } from 'react';
import { User, AppNotification } from '../types';
import { LogOut, Home, LayoutDashboard, UserCircle, Bell, Clock, Info, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface NavbarProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  notifications: AppNotification[];
  onMarkRead: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, activeTab, setActiveTab, onLogout, notifications, onMarkRead }) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const prevNotifCount = useRef(notifications.length);
  
  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Trigger animation when notification count increases
  useEffect(() => {
    if (notifications.length > prevNotifCount.current) {
      setShouldAnimate(true);
      const timer = setTimeout(() => setShouldAnimate(false), 800);
      return () => clearTimeout(timer);
    }
    prevNotifCount.current = notifications.length;
  }, [notifications.length]);

  const getNotifIcon = (type: string) => {
    switch(type) {
      case 'approval': return <CheckCircle className="text-emerald-500" size={16} />;
      case 'rejection': return <XCircle className="text-red-500" size={16} />;
      default: return <AlertCircle className="text-blue-500" size={16} />;
    }
  };

  return (
    <nav className="bg-white/80 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-40 shadow-sm">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="flex justify-between items-center h-20">
          
          <div 
            className="flex items-center gap-4 cursor-pointer group"
            onClick={() => setActiveTab('dashboard')}
          >
             <img 
                src="https://www.facultyplus.com/wp-content/uploads/2024/03/Mount-Zion-Coll-of-Engg-Tech.png" 
                alt="Mount Zion College Logo" 
                className="w-12 h-12 rounded-2xl object-cover shadow-xl group-hover:scale-110 transition-transform duration-500 border border-gray-100"
             />
             <div>
                <h1 className="text-lg font-black text-gray-900 leading-none tracking-tight group-hover:text-blue-600 transition-colors">MOUNTZION CONNECT</h1>
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mt-1">Institutional Hub</p>
             </div>
          </div>

          <div className="flex items-center gap-3">
             {/* Home Button */}
             <button 
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl transition-all duration-300 ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                <Home size={20} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] hidden sm:block">Home</span>
             </button>

             {/* Notification Bell */}
             <div className="relative">
                <button 
                  onClick={() => { setShowNotifs(!showNotifs); onMarkRead(); }}
                  className={`p-3 rounded-2xl transition-all relative ${showNotifs ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  <div className={shouldAnimate ? 'animate-bell-ring' : ''}>
                    <Bell size={22} />
                  </div>
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 border-2 border-white rounded-full flex items-center justify-center text-[8px] font-black text-white animate-bounce">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div className="absolute top-16 right-0 w-80 bg-white rounded-[2rem] shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="p-5 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-900">Live Notifications</h4>
                      <span className="text-[8px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-black">{notifications.length} Total</span>
                    </div>
                    <div className="max-h-96 overflow-y-auto custom-scrollbar">
                      {notifications.length > 0 ? notifications.map(n => (
                        <div key={n.id} className={`p-5 flex gap-4 hover:bg-gray-50 border-b border-gray-50 transition-colors ${!n.isRead ? 'bg-blue-50/30' : ''}`}>
                          <div className="shrink-0 mt-1">{getNotifIcon(n.type)}</div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-gray-800 leading-snug">{n.message}</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase mt-2 tracking-tighter flex items-center gap-1">
                              <Clock size={10} /> {n.time} • {n.docType}
                            </p>
                          </div>
                        </div>
                      )) : (
                        <div className="p-10 text-center text-gray-300">
                          <Info size={32} className="mx-auto mb-2 opacity-20" />
                          <p className="text-[10px] font-black uppercase tracking-widest leading-none">Registry Clear</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
             </div>

             <div className="hidden md:flex flex-col items-end mr-2 border-l border-gray-100 pl-6 h-10 justify-center">
                <span className="text-sm font-black text-gray-900 tracking-tight leading-none">{user.name}</span>
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 mt-1.5 leading-none">{user.role.replace('_', ' ')}</span>
             </div>
             
             <button 
               onClick={onLogout}
               className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all active:scale-95"
               title="Logout"
             >
               <LogOut size={22} />
             </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
