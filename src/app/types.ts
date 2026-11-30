export interface User {
  id: string;
  name: string;
  email?: string;
  favoriteTerrain?: string;
  weeklyGoalKm?: number;
  createdAt?: string;
  level: number;
  xp: number;
  totalDistance: number;
  achievements: Achievement[];
  avatar: string;
}

export interface PublicRunner {
  id: string;
  name: string;
  avatar: string;
  favoriteTerrain: string;
  level: number;
  xp: number;
  totalDistance: number;
  weeklyGoalKm: number;
  createdAt: string;
}

export interface TrackRunner {
  id: string;
  name: string;
  avatarUrl: string;
  time?: number; // em minutos
  rank: number;
}

export interface Track {
  id: string;
  name: string;
  distance: number; // em km
  difficulty: 'facil' | 'medio' | 'dificil';
  terrain: string;
  creatorId: string;
  creatorName: string;
  createdAt: Date;
  bestTime?: number; // em minutos
  completions: number;
  elevation?: number; // ganho de elevação em metros
  checkpoints?: Checkpoint[];
  mapPoints?: MapPoint[];
  topRunners?: TrackRunner[];
}

export interface Checkpoint {
  id: string;
  name: string;
  distance: number; // km desde o início
  description?: string;
}

export interface MapPoint {
  lat: number;
  lng: number;
}

export interface Run {
  id: string;
  trackId: string;
  trackName: string;
  userId: string;
  time: number; // em minutos
  distance: number; // em km
  date: Date;
  xpEarned: number;
  avgPace: number; // min/km
  avgSpeed: number; // km/h
  calories: number;
  elevationGain: number; // metros
  heartRateAvg?: number;
  heartRateMax?: number;
  splits?: Split[]; // tempo por km
  gpsData?: GPSPoint[];
}

export interface Split {
  km: number;
  time: number; // segundos
  pace: number; // min/km
}

export interface GPSPoint {
  lat: number;
  lng: number;
  timestamp: number;
  altitude?: number;
  speed?: number;
}

export interface Challenge {
  id: string;
  trackId: string;
  trackName: string;
  challengerId: string;
  challengerName: string;
  challengedId?: string;
  challengedName?: string;
  status: 'aberto' | 'aceito' | 'concluido';
  challengerTime?: number;
  challengedTime?: number;
  reward: number; // XP
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
}

export interface FriendRunner {
  id: string;
  name: string;
  avatarUrl: string;
  level: number;
  favoriteTerrain: string;
  status: 'amigo' | 'sugestao';
  roomId: string;
}

export interface ChatGroup {
  id: string;
  name: string;
  description: string;
  trackName?: string;
  memberIds: string[];
  createdBy: string;
  createdAt: string;
  roomId: string;
}

export interface ChatMessage {
  id: string;
  clientId?: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  createdAt: string;
}

export interface ChatStatePayload {
  friends: FriendRunner[];
  groups: ChatGroup[];
  messagesByRoom: Record<string, ChatMessage[]>;
}

