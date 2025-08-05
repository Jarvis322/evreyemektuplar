'use client';

import { Message } from '@/types/message';
import { Heart, ExternalLink, Calendar, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface MessageModalProps {
  message: Message;
  isOpen: boolean;
  onClose: () => void;
  onLike: (messageId: string) => void;
  currentUserId: string;
}

export default function MessageModal({ message, isOpen, onClose, onLike, currentUserId }: MessageModalProps) {
  const [isLiking, setIsLiking] = useState(false);
  const isLiked = message.likedBy.includes(currentUserId);

  const handleLike = async () => {
    setIsLiking(true);
    try {
      await onLike(message.id);
    } finally {
      setIsLiking(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  // ESC tuşu ile kapatma
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4 text-gray-600" />
        </button>

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-purple-400">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">
                  {message.name}
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  {formatDate(message.createdAt)}
                </div>
              </div>
            </div>
            
            {message.twitterProfile && (
              <a
                href={message.twitterProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-600 transition-colors"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            )}
          </div>

          {/* Message Content */}
          <div className="mb-6">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg">
              {message.message}
            </p>
          </div>

          {/* Image */}
          {message.imageUrl && (
            <div className="mb-6">
              <div className="relative w-full h-80 rounded-lg overflow-hidden">
                <Image
                  src={message.imageUrl}
                  alt="Mesaj görseli"
                  fill
                  className="object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}

          {/* Like Button */}
          <div className="flex items-center justify-center pt-4 border-t border-gray-100">
            <button
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-200 disabled:opacity-50 ${
                isLiked
                  ? 'bg-pink-100 text-pink-600 hover:bg-pink-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-pink-50 hover:text-pink-600'
              }`}
            >
              <Heart 
                className={`w-5 h-5 transition-all duration-200 ${
                  isLiked ? 'fill-current' : ''
                }`} 
              />
              <span className="font-medium">
                {message.heartCount > 0 && (
                  <span className="mr-1">{message.heartCount}</span>
                )}
                {isLiking ? 'Yükleniyor...' : (isLiked ? 'Beğendin' : 'Beğen')}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}