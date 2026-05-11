export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  fullName: string;
  avatarUrl?: string;
  role: 'admin' | 'user';
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  language: string;
  theme: 'light' | 'dark' | 'system';
  autoPlay: boolean;
  subtitlesEnabled: boolean;
  preferredQuality: string;
}

export interface UserContext {
  profile: UserProfile | null;
  settings: UserSettings;
  isLoading: boolean;
  isAuthenticated: boolean;
}
