'use client';

import { Message } from '@/types/message';
import { Heart, Calendar, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';

interface MessageCardProps {
  message: Message;
  onClick: () => void;
  currentUserId: string;
}

export default function MessageCard({ message, onClick, currentUserId }: MessageCardProps) {
  const isLiked = message.likedBy.includes(currentUserId);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
    }).format(new Date(date));
  };

  const truncateMessage = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer hover:scale-105 p-4 h-64 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-purple-400 flex-shrink-0">
          <Heart className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-800 text-sm truncate">
            {message.name}
          </h3>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Calendar className="w-3 h-3" />
            {formatDate(message.createdAt)}
          </div>
        </div>
      </div>

      {/* Message Preview */}
      <div className="flex-1 mb-3">
        <p className="text-gray-600 text-sm leading-relaxed">
          {truncateMessage(message.message)}
        </p>
      </div>

      {/* Image Indicator */}
      {message.imageUrl && (
        <div className="mb-3">
          <div className="relative w-full h-20 rounded-lg overflow-hidden">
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

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <div className="flex items-center gap-1">
          {message.imageUrl && (
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <ImageIcon className="w-3 h-3" />
              <span>Görsel</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          <Heart 
            className={`w-4 h-4 ${
              isLiked ? 'text-pink-500 fill-current' : 'text-gray-400'
            }`} 
          />
          {message.heartCount > 0 && (
            <span className="text-xs text-gray-500">{message.heartCount}</span>
          )}
        </div>
      </div>
    </div>
  );
}