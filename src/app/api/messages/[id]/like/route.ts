import { put, list } from '@vercel/blob';
import { NextRequest, NextResponse } from 'next/server';
import { Message } from '@/types/message';

const MESSAGES_BLOB_NAME = 'messages.json';

// Mesajı beğen/beğeniyi kaldır
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await request.json();
    const messageId = params.id;

    // Mevcut mesajları al
    let messages: Message[] = [];
    
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json({ error: 'Blob storage yapılandırılmamış' }, { status: 500 });
    }
    
    try {
      const { blobs } = await list({ prefix: MESSAGES_BLOB_NAME });
      if (blobs.length > 0) {
        const response = await fetch(blobs[0].url);
        messages = await response.json();
      }
    } catch (error) {
      console.error('Mesajlar alınamadı:', error);
      return NextResponse.json({ error: 'Mesajlar alınamadı' }, { status: 500 });
    }
    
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
    
    // Blob'a kaydet
    await put(MESSAGES_BLOB_NAME, JSON.stringify(updatedMessages), {
      access: 'public',
      contentType: 'application/json',
    });
    
    // Güncellenen mesajı bul ve döndür
    const updatedMessage = updatedMessages.find(msg => msg.id === messageId);
    
    return NextResponse.json(updatedMessage);
  } catch (error) {
    console.error('Beğeni güncellenirken hata oluştu:', error);
    return NextResponse.json({ error: 'Beğeni güncellenemedi' }, { status: 500 });
  }
}