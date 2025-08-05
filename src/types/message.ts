export interface Message {
  id: string;
  name: string;
  twitterProfile?: string;
  message: string;
  imageUrl?: string;
  createdAt: Date;
  heartCount: number;
  likedBy: string[]; // Kalp bırakan kullanıcıların ID'leri
} 