'use client';

import { useState } from 'react';
import { Heart, Send, Image as ImageIcon } from 'lucide-react';

interface MessageFormProps {
  onSubmit: (message: {
    name: string;
    twitterProfile?: string;
    message: string;
    imageFile?: File;
  }) => void;
}

export default function MessageForm({ onSubmit }: MessageFormProps) {
  const [name, setName] = useState('');
  const [twitterProfile, setTwitterProfile] = useState('');
  const [message, setMessage] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setIsSubmitting(true);
    
    try {
      await onSubmit({
        name: name.trim(),
        twitterProfile: twitterProfile.trim() || undefined,
        message: message.trim(),
        imageFile: imageFile || undefined,
      });

      // Form'u temizle
      setName('');
      setTwitterProfile('');
      setMessage('');
      setImageFile(null);
    } catch (error) {
      console.error('Mesaj gönderilirken hata oluştu:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-red-400 rounded-full flex items-center justify-center">
          <Heart className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Evre'ye Mesaj Gönder</h2>
          <p className="text-gray-600 text-sm">Sevgi dolu mesajınız Evre'nin kalbine dokunacak</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              İsim *
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Adınız"
              required
            />
          </div>
          
          <div>
            <label htmlFor="twitter" className="block text-sm font-medium text-gray-700 mb-2">
              X (Twitter) Profili
            </label>
            <input
              type="url"
              id="twitter"
              value={twitterProfile}
              onChange={(e) => setTwitterProfile(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://x.com/kullaniciadi"
            />
          </div>
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
            Mesajınız *
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Evre'ye iletmek istediğiniz sevgi dolu mesajınız..."
            required
          />
        </div>

        <div>
          <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-2">
            Görsel Yükle (İsteğe bağlı)
          </label>
          <div className="relative">
            <input
              type="file"
              id="image"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <ImageIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
          {imageFile && (
            <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-700">
                Seçilen dosya: {imageFile.name}
              </p>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !name.trim() || !message.trim()}
          className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white py-3 px-6 rounded-lg font-medium hover:from-pink-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Gönderiliyor...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Mesajı Gönder
            </>
          )}
        </button>
      </form>
    </div>
  );
} 