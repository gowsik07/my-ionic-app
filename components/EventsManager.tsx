import React, { useState, useMemo } from 'react';
import { User, AppEvent } from '../types';
import { Plus, Trash2, Calendar, MapPin, Users, Eye, Share2, Image, Video, Link2, CheckCircle, AlertCircle, X, Upload, Edit2, Facebook, Twitter, Mail, MessageCircle, Instagram } from 'lucide-react';
import ShareModal from './ShareModal';

interface EventWithMedia extends AppEvent {
  mediaUrls?: string[];
  mediaType?: 'photo' | 'video';
  shareToFacebook?: boolean;
  shareToTwitter?: boolean;
  shareToEmail?: boolean;
  shareToWhatsApp?: boolean;
  shareToInstagram?: boolean;
}

interface EventsManagerProps {
  user: User;
  events: EventWithMedia[];
  setEvents: (events: EventWithMedia[]) => void;
  onUploadNotification: (msg: string) => void;
  onVettingNotification: (msg: string, status: 'approved' | 'rejected') => void;
}

const EventsManager: React.FC<EventsManagerProps> = ({
  user,
  events,
  setEvents,
  onUploadNotification,
  onVettingNotification
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareEventData, setShareEventData] = useState<EventWithMedia | null>(null);
  const [formData, setFormData] = useState<Partial<EventWithMedia>>({
    title: '',
    description: '',
    date: '',
    time: '',
    venue: '',
    organizer: user.name,
    posterUrl: '',
    mediaUrls: [],
    mediaType: 'photo',
    shareToFacebook: false,
    shareToTwitter: false,
    shareToEmail: false,
    shareToWhatsApp: false,
    shareToInstagram: false
  });

  const isAdmin = user.role === 'admin' || user.role === 'super_admin';

  const filteredEvents = useMemo(() => {
    let result = events;
    
    if (!isAdmin) {
      result = result.filter(e => e.status === 'approved' || e.organizer === user.name);
    }

    if (filterStatus !== 'all') {
      result = result.filter(e => e.status === filterStatus);
    }

    return result;
  }, [events, isAdmin, user.name, filterStatus]);

  const handleAddEvent = () => {
    if (!formData.title || !formData.date || !formData.venue) {
      alert('Please fill required fields');
      return;
    }

    const newEvent: EventWithMedia = {
      id: editingId || `e${Date.now()}`,
      title: formData.title || '',
      description: formData.description || '',
      date: formData.date || '',
      time: formData.time || '09:00 AM',
      venue: formData.venue || '',
      organizer: formData.organizer || user.name,
      posterUrl: formData.posterUrl || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=1200',
      status: isAdmin ? 'approved' : 'pending',
      viewCount: 0,
      interestedCount: 0,
      likesCount: 0,
      department: 'Common',
      mediaUrls: formData.mediaUrls || [],
      mediaType: formData.mediaType || 'photo',
      shareToFacebook: formData.shareToFacebook || false,
      shareToTwitter: formData.shareToTwitter || false,
      shareToEmail: formData.shareToEmail || false,
      shareToWhatsApp: formData.shareToWhatsApp || false,
      shareToInstagram: formData.shareToInstagram || false
    };

    if (editingId) {
      setEvents(events.map(e => e.id === editingId ? newEvent : e));
      onVettingNotification(`Event "${newEvent.title}" updated`, 'approved');
    } else {
      setEvents([newEvent, ...events]);
      onUploadNotification(`Event "${newEvent.title}" created and pending approval`);
    }

    handleCloseModal();
  };

  const handleApproveEvent = (eventId: string) => {
    setEvents(events.map(e => e.id === eventId ? { ...e, status: 'approved' as const } : e));
    const event = events.find(e => e.id === eventId);
    onVettingNotification(`Event "${event?.title}" approved`, 'approved');
  };

  const handleRejectEvent = (eventId: string) => {
    setEvents(events.filter(e => e.id !== eventId));
    const event = events.find(e => e.id === eventId);
    onVettingNotification(`Event "${event?.title}" rejected`, 'rejected');
  };

  const handleDeleteEvent = (id: string) => {
    if (window.confirm('Are you sure?')) {
      setEvents(events.filter(e => e.id !== id));
    }
  };

  const handleEditEvent = (event: EventWithMedia) => {
    setFormData(event);
    setEditingId(event.id);
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      date: '',
      time: '',
      venue: '',
      organizer: user.name,
      posterUrl: '',
      mediaUrls: [],
      mediaType: 'photo',
      shareToFacebook: false,
      shareToTwitter: false,
      shareToEmail: false,
      shareToWhatsApp: false,
      shareToInstagram: false
    });
  };

  const handleShareEvent = (event: EventWithMedia) => {
    setShareEventData(event);
    setShowShareModal(true);
  };

  const handleShareConfirm = (platform: string) => {
    if (shareEventData) {
      alert(`Event "${shareEventData.title}" shared successfully to ${platform}!`);
    }
    setShowShareModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter mb-2">Events & Announcements</h1>
            <p className="text-sm md:text-base font-bold text-gray-500">Campus events, fests & celebrations with media</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-wider hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-200 active:scale-95 w-full sm:w-auto justify-center"
          >
            <Plus size={20} />
            <span>Create Event</span>
          </button>
        </div>

        {/* Filter Tabs */}
        {isAdmin && (
          <div className="flex flex-wrap gap-2 sm:gap-3 mb-8">
            {[
              { id: 'all', label: 'All Events' },
              { id: 'pending', label: 'Pending' },
              { id: 'approved', label: 'Approved' },
              { id: 'rejected', label: 'Rejected' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id as any)}
                className={`px-4 sm:px-6 py-2 sm:py-3 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider transition-all ${
                  filterStatus === tab.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                    : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-blue-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-dashed border-gray-200 p-12 sm:p-16 text-center">
            <Calendar size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-black text-gray-800 mb-2">No Events Yet</h3>
            <p className="text-gray-600 font-bold mb-6">Create an event to get started!</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-wider hover:bg-blue-700 transition-all inline-flex items-center gap-2 shadow-lg shadow-blue-200 active:scale-95"
            >
              <Plus size={20} />
              Create Event
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map(event => (
              <div key={event.id} className="bg-white rounded-2xl border-2 border-gray-100 overflow-hidden hover:shadow-lg hover:border-blue-300 transition-all">
                {/* Event Image */}
                <div className="relative h-40 sm:h-48 bg-gray-200 overflow-hidden group">
                  <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  {event.mediaUrls && event.mediaUrls.length > 0 && (
                    <div className="absolute top-3 right-3 flex gap-2">
                      {event.mediaType === 'photo' && (
                        <span className="px-3 py-1 bg-blue-600 text-white text-[10px] font-black rounded-full flex items-center gap-1">
                          <Image size={12} />
                          {event.mediaUrls.length}
                        </span>
                      )}
                      {event.mediaType === 'video' && (
                        <span className="px-3 py-1 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center gap-1">
                          <Video size={12} />
                          {event.mediaUrls.length}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    {event.status === 'approved' && (
                      <span className="px-3 py-1 bg-emerald-600 text-white text-[10px] font-black rounded-full">APPROVED</span>
                    )}
                    {event.status === 'pending' && (
                      <span className="px-3 py-1 bg-amber-600 text-white text-[10px] font-black rounded-full">PENDING</span>
                    )}
                    {event.status === 'rejected' && (
                      <span className="px-3 py-1 bg-red-600 text-white text-[10px] font-black rounded-full">REJECTED</span>
                    )}
                  </div>
                </div>

                {/* Event Details */}
                <div className="p-6">
                  <h3 className="text-lg font-black text-gray-900 mb-2 line-clamp-2">{event.title}</h3>
                  <p className="text-sm font-bold text-gray-500 mb-4 line-clamp-2">{event.description}</p>

                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600 font-bold">
                      <Calendar size={16} className="text-blue-600 flex-shrink-0" />
                      <span>{event.date} • {event.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 font-bold">
                      <MapPin size={16} className="text-blue-600 flex-shrink-0" />
                      <span>{event.venue}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 font-bold">
                      <Users size={16} className="text-blue-600 flex-shrink-0" />
                      <span>{event.organizer}</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg mb-4 text-xs font-black text-gray-600">
                    <div className="flex items-center gap-1">
                      <Eye size={14} />
                      {event.viewCount}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users size={14} />
                      {event.interestedCount}
                    </div>
                  </div>

                  {/* Sharing Platforms */}
                  {event.status === 'approved' && (event.shareToFacebook || event.shareToTwitter || event.shareToEmail || event.shareToWhatsApp || event.shareToInstagram) && (
                    <div className="flex gap-2 mb-4 flex-wrap">
                      {event.shareToFacebook && <Facebook size={16} className="text-blue-600" title="Shares to Facebook" />}
                      {event.shareToTwitter && <Twitter size={16} className="text-blue-400" title="Shares to Twitter" />}
                      {event.shareToEmail && <Mail size={16} className="text-red-600" title="Shares via Email" />}
                      {event.shareToWhatsApp && <MessageCircle size={16} className="text-emerald-600" title="Shares to WhatsApp" />}
                      {event.shareToInstagram && <Instagram size={16} className="text-pink-600" title="Shares to Instagram" />}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    {event.status === 'approved' && (
                      <button
                        onClick={() => handleShareEvent(event)}
                        className="flex-1 px-3 py-2 bg-blue-100 text-blue-600 rounded-lg font-black text-xs uppercase hover:bg-blue-200 transition-all flex items-center justify-center gap-1"
                      >
                        <Share2 size={14} />
                        Share
                      </button>
                    )}
                    {event.organizer === user.name && (
                      <>
                        <button
                          onClick={() => handleEditEvent(event)}
                          className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg font-black text-xs uppercase hover:bg-blue-700 transition-all"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg font-black text-xs uppercase hover:bg-red-700 transition-all"
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {isAdmin && event.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApproveEvent(event.id)}
                          className="flex-1 px-3 py-2 bg-emerald-600 text-white rounded-lg font-black text-xs uppercase hover:bg-emerald-700 transition-all"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectEvent(event.id)}
                          className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg font-black text-xs uppercase hover:bg-red-700 transition-all"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create/Edit Event Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-lg p-4">
            <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-2xl max-h-[95vh] overflow-y-auto p-6 sm:p-8 shadow-2xl animate-in slide-in-from-bottom sm:zoom-in-95">
              <div className="flex justify-between items-center mb-6 sticky top-0 bg-white pb-4">
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 uppercase tracking-tight">
                  {editingId ? 'Edit Event' : 'Create Event'}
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
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Event Title *</label>
                  <input
                    type="text"
                    value={formData.title || ''}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., ZION FEST 2025"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Description *</label>
                  <textarea
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Event description..."
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Date *</label>
                    <input
                      type="date"
                      value={formData.date || ''}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Time</label>
                    <input
                      type="time"
                      value={formData.time || '09:00'}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Venue *</label>
                  <input
                    type="text"
                    value={formData.venue || ''}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="e.g., Zion Auditorium"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-black text-gray-700 mb-2 uppercase tracking-wider">Poster URL</label>
                  <input
                    type="url"
                    value={formData.posterUrl || ''}
                    onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg font-bold focus:border-blue-600 focus:outline-none transition-colors"
                  />
                </div>

                {/* Media Type Selection */}
                <div>
                  <label className="block text-sm font-black text-gray-700 mb-3 uppercase tracking-wider">Add Media</label>
                  <div className="flex gap-3 mb-4">
                    <button
                      onClick={() => setFormData({ ...formData, mediaType: 'photo' })}
                      className={`flex-1 px-4 py-3 rounded-lg font-black text-sm uppercase tracking-wider transition-all ${
                        formData.mediaType === 'photo'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      <Image size={16} className="inline mr-2" />
                      Photos
                    </button>
                    <button
                      onClick={() => setFormData({ ...formData, mediaType: 'video' })}
                      className={`flex-1 px-4 py-3 rounded-lg font-black text-sm uppercase tracking-wider transition-all ${
                        formData.mediaType === 'video'
                          ? 'bg-red-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      <Video size={16} className="inline mr-2" />
                      Videos
                    </button>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 text-center">
                    <Upload size={32} className="text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-bold text-gray-600">Add {formData.mediaType === 'photo' ? 'photos' : 'videos'} (comma separated URLs)</p>
                  </div>
                </div>

                {/* Share Options */}
                <div>
                  <label className="block text-sm font-black text-gray-700 mb-3 uppercase tracking-wider">Share To</label>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-all">
                      <input
                        type="checkbox"
                        checked={formData.shareToFacebook || false}
                        onChange={(e) => setFormData({ ...formData, shareToFacebook: e.target.checked })}
                        className="w-5 h-5 rounded"
                      />
                      <Facebook size={18} className="text-blue-600" />
                      <span className="font-black text-gray-700">Facebook</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-all">
                      <input
                        type="checkbox"
                        checked={formData.shareToWhatsApp || false}
                        onChange={(e) => setFormData({ ...formData, shareToWhatsApp: e.target.checked })}
                        className="w-5 h-5 rounded"
                      />
                      <MessageCircle size={18} className="text-emerald-600" />
                      <span className="font-black text-gray-700">WhatsApp</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-all">
                      <input
                        type="checkbox"
                        checked={formData.shareToInstagram || false}
                        onChange={(e) => setFormData({ ...formData, shareToInstagram: e.target.checked })}
                        className="w-5 h-5 rounded"
                      />
                      <Instagram size={18} className="text-pink-600" />
                      <span className="font-black text-gray-700">Instagram</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-all">
                      <input
                        type="checkbox"
                        checked={formData.shareToTwitter || false}
                        onChange={(e) => setFormData({ ...formData, shareToTwitter: e.target.checked })}
                        className="w-5 h-5 rounded"
                      />
                      <Twitter size={18} className="text-blue-400" />
                      <span className="font-black text-gray-700">Twitter / X</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-all">
                      <input
                        type="checkbox"
                        checked={formData.shareToEmail || false}
                        onChange={(e) => setFormData({ ...formData, shareToEmail: e.target.checked })}
                        className="w-5 h-5 rounded"
                      />
                      <Mail size={18} className="text-red-600" />
                      <span className="font-black text-gray-700">Email Newsletter</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 sticky bottom-0 bg-white pt-4">
                <button
                  onClick={handleAddEvent}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-black uppercase tracking-wider hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200 active:scale-95"
                >
                  <CheckCircle size={20} />
                  {editingId ? 'Update' : 'Create'}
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
      </div>

      {/* Share Modal */}
      {showShareModal && shareEventData && (
        <ShareModal
          event={shareEventData}
          onClose={() => setShowShareModal(false)}
          onShare={handleShareConfirm}
        />
      )}
    </div>
  );
};

export default EventsManager;
