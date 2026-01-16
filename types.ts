
export enum AppTab {
  DASHBOARD = 'dashboard',
  COMMUNITY = 'community',
  ACTIVITIES = 'activities',
  COUNSELORS = 'counselors',
  LIVE = 'live'
}

export enum AppState {
  LOGIN = 'login',
  ONBOARDING = 'onboarding',
  MAIN = 'main'
}

export interface UserStats {
  streak: number;
  points: number;
  level: number;
  xpToNextLevel: number;
  mood: number; // 1-10
  waterLevel: number; // 0-100
  isScreened: boolean;
  lastTestResult?: 'low' | 'moderate' | 'high';
}

export interface Message {
  id: string;
  sender: 'user' | 'bot' | 'system' | 'community';
  text: string;
  timestamp: Date;
  username?: string;
  avatar?: string;
}

export interface Counselor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  price: number;
  distance: string;
  image: string;
  url?: string;
}
