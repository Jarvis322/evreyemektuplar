import { put, list } from '@vercel/blob';
import { NextRequest, NextResponse } from 'next/server';
import { Message } from '@/types/message';

const MESSAGES_BLOB_NAME = 'messages.json';

// Mesajları getir
export async function GET() {
  try {
    // Blob listesini al
    const { blobs } = await list({ prefix: MESSAGES_BLOB_NAME });
    
    if (blobs.length > 0) {
      // İlk blob'u al (messages.json)
      const response = await fetch(blobs[0].url);
      const messages = await response.json();
      return NextResponse.json(messages);
    } else {
      // Dosya yoksa boş array döndür
      return NextResponse.json([]);
    }
  } catch (error) {
    console.error('Mesajlar alınırken hata:', error);
    // Hata durumunda boş array döndür
    return NextResponse.json([]);
  }
}

// Yeni mesaj ekle
export async function POST(request: NextRequest) {
  try {
    const messageData = await request.json();
    
    const newMessage: Message = {
      id: Date.now().toString(),
      name: messageData.name,
      twitterProfile: messageData.twitterProfile,
      message: messageData.message,
      imageUrl: messageData.imageUrl,
      createdAt: new Date(),
      heartCount: 0,
      likedBy: [],
    };

    // Mevcut mesajları al
    let messages: Message[] = [];
    try {
      const { blobs } = await list({ prefix: MESSAGES_BLOB_NAME });
      if (blobs.length > 0) {
        const response = await fetch(blobs[0].url);
        messages = await response.json();
      }
    } catch (error) {
      console.log('Mevcut mesajlar bulunamadı, yeni dosya oluşturuluyor');
    }
    
    // Yeni mesajı başa ekle
    const updatedMessages = [newMessage, ...messages];
    
    // Blob'a kaydet
    await put(MESSAGES_BLOB_NAME, JSON.stringify(updatedMessages), {
      access: 'public',
      contentType: 'application/json',
    });
    
    return NextResponse.json(newMessage);
  } catch (error) {
    console.error('Mesaj kaydedilirken hata:', error);
    return NextResponse.json({ error: 'Mesaj kaydedilemedi' }, { status: 500 });
  }
}