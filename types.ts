
export interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatar: string;
  pattaBalance: number;
  bio: string;
  followersCount: number;
  followingCount: number;
  createdAt: number;
}

export interface Post {
  id: string;
  userId: string;
  user: {
    username: string;
    displayName: string;
    avatar: string;
  };
  content: string;
  tipsReceived: number;
  commentsCount: number;
  likesCount: number;
  isLiked: boolean;
  createdAt: number;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  avatar: string;
  content: string;
  createdAt: number;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: number;
}

export enum TransactionType {
  EARNED = 'EARNED',
  SPENT = 'SPENT',
}

export enum TransactionSource {
  QUEST = 'QUEST',
  ACHIEVEMENT = 'ACHIEVEMENT',
  TIP = 'TIP',
  MESSAGE = 'MESSAGE',
  BONUS = 'BONUS',
  TRANSFER = 'TRANSFER',
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: TransactionType;
  source: TransactionSource;
  description: string;
  createdAt: number;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  reward: number;
  requirementType: 'post' | 'comment' | 'login' | 'tip';
  requirementValue: number;
}

export interface UserQuest {
  questId: string;
  progress: number;
  completed: boolean;
  completedAt?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  reward: number;
  requirementType: 'post_count' | 'follower_count' | 'patta_earned';
  requirementValue: number;
}

export interface UserAchievement {
  achievementId: string;
  unlockedAt: number;
}

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar: string;
  lastMessage?: string;
  lastTimestamp?: number;
}
