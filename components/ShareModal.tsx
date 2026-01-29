import React from 'react';
import { X, Facebook, MessageCircle, Instagram, Image as ImageIcon } from 'lucide-react';

interface ShareModalProps {
  event: {
    id: string;
    title: string;
    date: string;
    time: string;
    venue: string;
    description: string;
    posterUrl?: string;
  };
  onClose: () => void;
  onShare: (platform: string) => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ event, onClose, onShare }) => {
  const generateShareText = () => {
    return `🎉 ${event.title}\n📅 ${event.date} at ${event.time}\n📍 ${event.venue}\n\n${event.description}`;
  };

  const shareText = generateShareText();
  const whatsappText = event.posterUrl 
    ? `${shareText}\n\n🖼️ [Event Image: ${event.posterUrl}]`
    : shareText;
  const encodedText = encodeURIComponent(shareText);
  const encodedWhatsappText = encodeURIComponent(whatsappText);
  const encodedUrl = encodeURIComponent(window.location.href);

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
    whatsapp: `https://wa.me/?text=${encodedWhatsappText}`,
    whatsappWeb: `https://web.whatsapp.com/send?text=${encodedWhatsappText}`,
    instagram: `https://www.instagram.com/`, // Instagram doesn't have direct share link, opens app
  };

  const handleShare = (platform: string) => {
    if (platform === 'facebook') {
      window.open(shareLinks.facebook, '_blank', 'width=600,height=400');
    } else if (platform === 'whatsapp') {
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobile = /iphone|ipad|ipod|android/i.test(userAgent);
      
      if (isMobile) {
        window.open(shareLinks.whatsapp, '_blank');
      } else {
        window.open(shareLinks.whatsappWeb, '_blank');
      }
    } else if (platform === 'instagram') {
      navigator.clipboard.writeText(shareText);
      alert('Event details copied to clipboard!\n\nOpen Instagram and paste in your story or post.\n\nDon\'t forget to add the event image manually!');
    }
    onShare(platform);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-lg p-4">
      <div className="bg-white rounded-3xl w-full sm:max-w-md shadow-2xl animate-in zoom-in-95">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b-2 border-gray-100">
          <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Share Event</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all"
          >
            <X size={24} className="text-gray-600" />
          </button>
        </div>

        {/* Event Preview with Image */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-b-2 border-gray-100">
          {event.posterUrl && (
            <div className="w-full h-48 bg-gray-200 overflow-hidden">
              <img 
                src={event.posterUrl} 
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="p-6">
            <h3 className="text-lg font-black text-gray-900 mb-2 line-clamp-2">{event.title}</h3>
            <div className="text-sm font-bold text-gray-600 space-y-1">
              <p>📅 {event.date} • {event.time}</p>
              <p>📍 {event.venue}</p>
              {event.posterUrl && (
                <p className="text-xs text-blue-600 mt-3 flex items-center gap-1 font-bold">
                  <ImageIcon size={12} /> Image included in WhatsApp share
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Share Buttons */}
        <div className="p-6 space-y-3">
          <button
            onClick={() => handleShare('facebook')}
            className="w-full px-6 py-4 bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-wider hover:bg-blue-700 transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-200 active:scale-95"
          >
            <Facebook size={20} />
            <span>Share on Facebook</span>
          </button>

          <button
            onClick={() => handleShare('whatsapp')}
            className="w-full px-6 py-4 bg-emerald-600 text-white rounded-xl font-black text-sm uppercase tracking-wider hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 shadow-lg shadow-emerald-200 active:scale-95"
          >
            <MessageCircle size={20} />
            <span>Share on WhatsApp</span>
          </button>

          <button
            onClick={() => handleShare('instagram')}
            className="w-full px-6 py-4 bg-gradient-to-r from-pink-500 via-red-500 to-orange-400 text-white rounded-xl font-black text-sm uppercase tracking-wider hover:from-pink-600 hover:via-red-600 hover:to-orange-500 transition-all flex items-center justify-center gap-3 shadow-lg shadow-pink-200 active:scale-95"
          >
            <Instagram size={20} />
            <span>Share on Instagram</span>
          </button>
        </div>

        {/* Instructions */}
        <div className="px-6 pb-6 pt-4 border-t-2 border-gray-100 bg-gray-50 rounded-b-3xl">
          <p className="text-xs font-bold text-gray-600 text-center leading-relaxed">
            💡 <strong>Tip:</strong> WhatsApp shares include event image + details. Instagram requires manual image upload.
          </p>
        </div>

        {/* Close Button */}
        <div className="px-6 py-3">
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-black text-sm uppercase tracking-wider hover:bg-gray-300 transition-all active:scale-95"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
