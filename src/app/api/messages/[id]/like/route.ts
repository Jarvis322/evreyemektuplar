import { kv } from '@vercel/kv';
import { NextRequest, NextResponse } from 'next/server';
import { Message } from '@/types/message';

// Mesajı beğen/beğeniyi kaldır
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await request.json();
    const messageId = params.id;

    // Mevcut mesajları al
    const messages = await kv.get<Message[]>('messages') || [];
    
    // Mesajı bul ve beğeni durumunu güncelle
    const updatedMessages = messages.map(msg => {
      if (msg.id === messageId) {
        const isLiked = msg.likedBy.includes(userId);
        if (isLiked) {
          // Unlike
          return {
            ...msg,
            heartCount: msg.heartCount - 1,
            likedBy: msg.likedBy.filter(id => id !== userId),
          };
        } else {
          // Like
          return {
            ...msg,
            heartCount: msg.heartCount + 1,
            likedBy: [...msg.likedBy, userId],
          };
        }
      }
      return msg;
    });
    
    // KV'ye kaydet
    await kv.set('messages', updatedMessages);
    
    // Güncellenen mesajı bul ve döndür
    const updatedMessage = updatedMessages.find(msg => msg.id === messageId);
    
    return NextResponse.json(updatedMessage);
  } catch (error) {
    console.error('Beğeni güncellenirken hata:', error);
    return NextResponse.json({ error: 'Beğeni güncellenemedi' }, { status: 500 });
  }
}