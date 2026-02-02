
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isVip: boolean;
  vipExpiry?: number;
  favoriteMovie?: string;
  mutedUserIds?: string[];
  blockedUserIds?: string[];
  friendIds?: string[];
  shortId: string;
}

export interface Reaction {
  emoji: string;
  count: number;
  userIds: string[];
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: Date;
  isSystem?: boolean;
  movieLink?: {
    platform: 'netflix' | 'disney' | 'prime' | 'other';
    url: string;
  };
  reactions?: Reaction[];
}

export interface ChatRoom {
  id: string;
  numericId: string;
  title: string;
  description: string;
  category: string;
  creatorId: string;
  adminIds: string[]; // Added adminIds
  memberCount: number;
  lastActivity: Date;
  image?: string;
  password?: string;
}

export interface AccountProduct {
  id: string;
  name: string;
  price: number;
  description: string;
  platform: 'netflix' | 'disney' | 'osn' | 'prime' | 'apple' | 'vip';
  duration: string;
  badge?: string;
}
