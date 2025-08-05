import { kv } from '@vercel/kv';
import { NextRequest, NextResponse } from 'next/server';
import { Message } from '@/types/message';

// Mesajları getir
export async function GET() {
  try {
    const messages = await kv.get<Message[]>('messages') || [];
    return NextResponse.json(messages);
  } catch (error) {
    console.error('Mesajlar alınırken hata:', error);
    return NextResponse.json({ error: 'Mesajlar alınamadı' }, { status: 500 });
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
    const messages = await kv.get<Message[]>('messages') || [];
    
    // Yeni mesajı başa ekle
    const updatedMessages = [newMessage, ...messages];
    
    // KV'ye kaydet
    await kv.set('messages', updatedMessages);
    
    return NextResponse.json(newMessage);
  } catch (error) {
    console.error('Mesaj kaydedilirken hata:', error);
    return NextResponse.json({ error: 'Mesaj kaydedilemedi' }, { status: 500 });
  }
}