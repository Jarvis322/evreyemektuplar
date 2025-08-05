'use client';

import { useState, useEffect } from 'react';
import MessageForm from '@/components/MessageForm';
import MessageCard from '@/components/MessageCard';
import MessageModal from '@/components/MessageModal';
import { Message } from '@/types/message';
import { Heart, Users, MessageCircle } from 'lucide-react';

// Mesajlar artık Vercel KV'den geliyor

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  // Kullanıcı ID'si oluştur (localStorage'dan al veya yeni oluştur)
  useEffect(() => {
    let userId = localStorage.getItem('userId');
    if (!userId) {
      userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('userId', userId);
    }
    setCurrentUserId(userId);
  }, []);

  // Mesajları yükle
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await fetch('/api/messages');
        if (response.ok) {
          const data = await response.json();
          setMessages(data);
        }
      } catch (error) {
        console.error('Mesajlar yüklenirken hata:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, []);

  const handleSubmitMessage = async (messageData: {
    name: string;
    twitterProfile?: string;
    message: string;
    imageFile?: File;
  }) => {
    try {
      // Eğer görsel dosyası varsa, URL oluştur
      let imageUrl: string | undefined;
      if (messageData.imageFile) {
        imageUrl = URL.createObjectURL(messageData.imageFile);
      }

      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: messageData.name,
          twitterProfile: messageData.twitterProfile,
          message: messageData.message,
          imageUrl,
        }),
      });

      if (response.ok) {
        const newMessage = await response.json();
        setMessages(prev => [newMessage, ...prev]);
        console.log('Mesaj başarıyla kaydedildi:', newMessage);
      } else {
        console.error('Mesaj kaydedilemedi');
      }
    } catch (error) {
      console.error('Mesaj gönderilirken hata:', error);
    }
  };

  const handleLikeMessage = async (messageId: string) => {
    try {
      console.log('Beğeni işlemi başlıyor:', { messageId, currentUserId });
      
      const response = await fetch(`/api/messages/${messageId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: currentUserId }),
      });

      console.log('API Response:', response.status, response.statusText);

      if (response.ok) {
        const updatedMessage = await response.json();
        console.log('Güncellenen mesaj:', updatedMessage);
        
        setMessages(prev => 
          prev.map(msg => msg.id === messageId ? updatedMessage : msg)
        );
        
        // Modal'daki mesajı da güncelle
        if (selectedMessage && selectedMessage.id === messageId) {
          setSelectedMessage(updatedMessage);
        }
      } else {
        const errorText = await response.text();
        console.error('Beğeni güncellenemedi:', response.status, errorText);
      }
    } catch (error) {
      console.error('Beğeni güncellenirken hata:', error);
    }
  };

  const handleCardClick = (message: Message) => {
    setSelectedMessage(message);
  };

  const handleCloseModal = () => {
    setSelectedMessage(null);
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-red-400 rounded-full flex items-center justify-center">
              <Heart className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Evre için Mesajlar
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Evre Clark'a sevgi dolu mesajlarınızı iletin. Her kelime onun kalbine dokunacak ve gücüne güç katacak.
          </p>
          
          {/* Stats */}
          <div className="flex justify-center gap-8 mb-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-pink-600">{messages.length}</div>
              <div className="text-gray-600 flex items-center gap-1">
                <MessageCircle className="w-4 h-4" />
                Mesaj
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {messages.reduce((total, m) => total + m.heartCount, 0)}
              </div>
              <div className="text-gray-600 flex items-center gap-1">
                <Heart className="w-4 h-4" />
                Kalp
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {new Set(messages.map(m => m.name)).size}
              </div>
              <div className="text-gray-600 flex items-center gap-1">
                <Users className="w-4 h-4" />
                Kişi
              </div>
            </div>
          </div>
        </div>

        {/* Message Form */}
        <MessageForm onSubmit={handleSubmitMessage} />

        {/* Messages */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Sevgi Dolu Mesajlar
          </h2>
          
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-500 text-lg">
                Mesajlar yükleniyor...
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                Henüz mesaj yok. İlk mesajı sen gönder!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {messages.map((message) => (
                <MessageCard
                  key={message.id}
                  message={message}
                  onClick={() => handleCardClick(message)}
                  currentUserId={currentUserId}
                />
              ))}
            </div>
          )}
        </div>

        {/* Message Modal */}
        {selectedMessage && (
          <MessageModal
            message={selectedMessage}
            isOpen={!!selectedMessage}
            onClose={handleCloseModal}
            onLike={handleLikeMessage}
            currentUserId={currentUserId}
          />
        )}

        {/* Footer */}
        <footer className="text-center mt-16 pt-8 border-t border-gray-200">
          <p className="text-gray-500 mb-4">
            Bu site Evre Clark için sevgi dolu mesajlar toplamak amacıyla oluşturulmuştur.
          </p>
          <div className="space-y-2">
            <p className="text-gray-400 text-sm">
              © 2025 - ∞ Evre için Mesajlar
            </p>
            <p className="text-gray-400 text-sm">
              <a 
                href="https://x.com/yigitech" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-600 transition-colors"
              >
                @yigitech
              </a> 
              {' '}tarafından Evre'ye sonsuz sevgilerle yapılmıştır ❤️
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
} 