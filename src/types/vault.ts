export type VaultTab = 'apps' | 'photos' | 'videos';

export type AppScreen = 'game' | 'private-space' | 'device-specs' | 'locked';

export type ThemeMode = 'dark' | 'light';

export type AccentSlot =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'primary-container'
  | 'secondary-container'
  | 'tertiary-container';

export interface PrivateAppItem {
  id: string;
  name: string;
  icon: string;
  accent: AccentSlot;
  packageName: string;
  version: string;
  sizeMB: number;
  category: string;
  description: string;
  notificationsHidden: boolean;
  biometricRequired: boolean;
  addedAt: string;
  previewType: 'chat' | 'drive' | 'notes' | 'browser' | 'auth' | 'generic';
}

export interface AvailableAppCandidate {
  id: string;
  name: string;
  icon: string;
  accent: AccentSlot;
  packageName: string;
  version: string;
  sizeMB: number;
  category: string;
  description: string;
}

export interface PrivatePhotoItem {
  id: string;
  title: string;
  filename: string;
  src: string;
  sizeMB: number;
  resolution: string;
  capturedAt: string;
  cameraInfo: string;
  album: string;
}

export interface PrivateVideoItem {
  id: string;
  filename: string;
  title: string;
  thumbnail: string;
  videoUrl?: string;
  duration: string;
  durationSeconds: number;
  quality: string;
  sizeMB: number;
  recordedAt: string;
  codec: string;
}

export interface EncryptedNote {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface VaultState {
  apps: PrivateAppItem[];
  photos: PrivatePhotoItem[];
  videos: PrivateVideoItem[];
  notes: EncryptedNote[];
  pin: string;
  autoLockMinutes: number;
  hideNotifications: boolean;
  stealthIcon: boolean;
  totalPartitionGB: number;
}
