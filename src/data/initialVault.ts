import type { AvailableAppCandidate, VaultState } from '../types/vault';

// Exact hotlinked media assets from design/Private_Space.html
export const INITIAL_PHOTOS_BASE_COUNT = 48;
export const INITIAL_VIDEOS_BASE_COUNT = 7;

export const INITIAL_VAULT_STATE: VaultState = {
  totalPartitionGB: 64,
  pin: '2021',
  autoLockMinutes: 5,
  hideNotifications: true,
  stealthIcon: false,
  apps: [
    {
      id: 'signal',
      name: 'Signal',
      icon: 'chat',
      accent: 'primary',
      packageName: 'org.thoughtcrime.securesms',
      version: '7.18.2',
      sizeMB: 342,
      category: 'Messaging',
      description: 'End-to-end encrypted messaging isolated inside the Knox container with sealed sender profiles.',
      notificationsHidden: true,
      biometricRequired: true,
      addedAt: 'Dec 12, 2026',
      previewType: 'chat',
    },
    {
      id: 'proton-drive',
      name: 'Proton Drive',
      icon: 'cloud_lock',
      accent: 'secondary',
      packageName: 'me.proton.android.drive',
      version: '2.14.0',
      sizeMB: 890,
      category: 'Storage',
      description: 'Zero-knowledge encrypted cloud storage synced exclusively over the Private Space network profile.',
      notificationsHidden: true,
      biometricRequired: true,
      addedAt: 'Dec 14, 2026',
      previewType: 'drive',
    },
    {
      id: 'vault-notes',
      name: 'Vault Notes',
      icon: 'edit_note',
      accent: 'tertiary',
      packageName: 'com.samsung.knox.notes',
      version: '4.4.1',
      sizeMB: 128,
      category: 'Productivity',
      description: 'Offline-only encrypted scratchpad protected by hardware-backed AES-256 XTS keys.',
      notificationsHidden: true,
      biometricRequired: true,
      addedAt: 'Dec 15, 2026',
      previewType: 'notes',
    },
    {
      id: 'private-web',
      name: 'Private Web',
      icon: 'vpn_lock',
      accent: 'primary-container',
      packageName: 'com.sec.android.app.sbrowser.priv',
      version: '25.0.3',
      sizeMB: 516,
      category: 'Browser',
      description: 'Sandboxed browser instance with separate cookies, DNS-over-HTTPS, and auto-clearing history.',
      notificationsHidden: true,
      biometricRequired: false,
      addedAt: 'Dec 19, 2026',
      previewType: 'browser',
    },
    {
      id: 'auth-keys',
      name: 'Auth Keys',
      icon: 'passkey',
      accent: 'secondary-container',
      packageName: 'com.samsung.knox.auth',
      version: '3.2.8',
      sizeMB: 74,
      category: 'Security',
      description: 'Hardware-isolated TOTP authenticator tokens and passkey credentials stored inside the secure element.',
      notificationsHidden: true,
      biometricRequired: true,
      addedAt: 'Dec 21, 2026',
      previewType: 'auth',
    },
  ],
  photos: [
    {
      id: 'photo-1',
      title: 'Evening glass pavilion reflection',
      filename: 'IMG_20261224_194210.jpg',
      src: 'https://lh3.googleusercontent.com/aida/ALJJyrA-tDgi9I1dMRUvY8nWl3HPfVfTnr2hwDovegsVyQV36m2uNeyyw44ptxevj6hAyb97RWqWLSexNfR73_oSWM-3Uydi8h-7aiPmyPORnskRCoCaIiozLTVksyf9hDnysllIaQqOulu7NWisS9B3b_kz9SnUn68SK5B4cl41YtiOgg61Po23ZEL2Id2-OYqcWWzVJLgdLVLBCSnwE4lYoSVzW0bIZD4cqFTWq5abGA2muf53KQuU5uG0hA',
      sizeMB: 4.8,
      resolution: '4000 × 3000',
      capturedAt: 'Dec 24, 2026 · 19:42',
      cameraInfo: '108 MP Wide · f/1.8 · ISO 200',
      album: 'Architecture',
    },
    {
      id: 'photo-2',
      title: 'Coastal cliffside at golden hour',
      filename: 'IMG_20261226_172844.jpg',
      src: 'https://lh3.googleusercontent.com/aida/ALJJyrBtBpHbDqZ7wxt8vph7pBHKMoH6KIs40n5kOj6EkwDPDmb4pNv2HkvisHO4eGKYunmRDVI3DMpB5PfBRPw9L5DRaN3RrCtQxc2LOMwt8E0-ZFN2J7Pa_iTz1IiNL9wVh-BgRvqy2eDMpNSIJPaW64zqO1Ftd5bE4iIDJJyX2fBshj_3Wncfsato-LCUU4gHacZUzmNMKPKC7Jh3ICEXiUuj_mLobPSy3121TZAbrRN486o-ugiardQLyg',
      sizeMB: 6.2,
      resolution: '4000 × 3000',
      capturedAt: 'Dec 26, 2026 · 17:28',
      cameraInfo: '12 MP Ultra Wide · f/2.2 · ISO 64',
      album: 'Travel',
    },
    {
      id: 'photo-3',
      title: 'Mechanical wristwatch on slate',
      filename: 'IMG_20261228_110519.jpg',
      src: 'https://lh3.googleusercontent.com/aida/ALJJyrD64RyzT2nYeVcLsiCEbef5VeA5c-DtvTVaiUPPiOO_CVM7YoSeqeK-RML9SDwvlPZXopfm2aWg2byzI0HOjw17EpW8M6WAUoEDDZ-X6d2h-AyNGz0SV0wuqxe27GcIH8X2NNSDDF5Q1VqtY92cAEMs-OoYLT8Br4rTRCatf9-ck_-1lDpNPyKRqBInMf0aMofmskpkZA6v14T26jsSmvQz_bSElwZYuvKRQfq_qlO5CvQYZ2d19Lcq',
      sizeMB: 3.9,
      resolution: '3840 × 2880',
      capturedAt: 'Dec 28, 2026 · 11:05',
      cameraInfo: '10 MP 3× Telephoto · f/2.4 · ISO 125',
      album: 'Objects',
    },
  ],
  videos: [
    {
      id: 'video-1',
      filename: 'Night_Drive_Dec28.mp4',
      title: 'Evening city avenue rain drive',
      thumbnail: 'https://lh3.googleusercontent.com/aida/ALJJyrA1cIYfZ46Ld-5_E2M0pXvPTaYvnMOe5-1xic8ZA541KK3uzLH11ZnwU9xpqQAbjGkQCzmyAJwZ9FuV0oiF5Tkzf64UcSGq1yewL474164aTK32fR-7v0EETy6zSvJPWDoh5iFQxWmPSQQXf-ua0vIpECOIkkgxw_K6wv3iSJKfoQ-t5QAQdyITpbmYESeWIXKGafU7XBqvPVxKfFDsZ-kLKpLrDrEQCWxxWcfSjKqMrM7hgktXnHkn2BkhM8k',
      duration: '02:14',
      durationSeconds: 134,
      quality: '4K',
      sizeMB: 642,
      recordedAt: 'Dec 28, 2026 · 22:18',
      codec: 'HEVC · 60 fps · HDR10+',
    },
  ],
  notes: [
    {
      id: 'note-1',
      title: 'Recovery seed checklist',
      body: 'Hardware key #1 stored in home safe.\nHardware key #2 verified on Dec 21.\nBackup passphrase sealed offline — never upload unencrypted.',
      updatedAt: 'Dec 27, 2026',
    },
    {
      id: 'note-2',
      title: 'Travel itinerary copies',
      body: 'Passport renewal receipt saved in Proton Drive /Personal/IDs.\nEmbassy emergency contact saved locally in encrypted contacts.',
      updatedAt: 'Dec 22, 2026',
    },
  ],
};

export const AVAILABLE_APPS_TO_HIDE: AvailableAppCandidate[] = [
  {
    id: 'telegram',
    name: 'Telegram',
    icon: 'send',
    accent: 'primary',
    packageName: 'org.telegram.messenger',
    version: '11.4.2',
    sizeMB: 286,
    category: 'Messaging',
    description: 'Move Telegram into the isolated partition with separate local cache.',
  },
  {
    id: 'banking',
    name: 'Wallet Bank',
    icon: 'account_balance',
    accent: 'tertiary',
    packageName: 'com.wallet.banking.app',
    version: '9.1.0',
    sizeMB: 194,
    category: 'Finance',
    description: 'Require Knox biometric authentication before launching financial accounts.',
  },
  {
    id: 'documents',
    name: 'Doc Scanner',
    icon: 'document_scanner',
    accent: 'secondary',
    packageName: 'com.sec.android.scan',
    version: '3.6.5',
    sizeMB: 152,
    category: 'Utility',
    description: 'Keep scanned contracts and IDs encrypted outside the shared Downloads folder.',
  },
  {
    id: 'email',
    name: 'Secure Mail',
    icon: 'mail_lock',
    accent: 'primary-container',
    packageName: 'ch.protonmail.android',
    version: '4.7.1',
    sizeMB: 224,
    category: 'Communication',
    description: 'Isolate private inbox notifications from the main One UI lock screen.',
  },
  {
    id: 'calendar',
    name: 'Private Cal',
    icon: 'event_note',
    accent: 'secondary-container',
    packageName: 'com.samsung.knox.calendar',
    version: '12.5.0',
    sizeMB: 96,
    category: 'Productivity',
    description: 'Store sensitive appointments and reminders in an encrypted local database.',
  },
  {
    id: 'journal',
    name: 'Voice Memo',
    icon: 'mic',
    accent: 'tertiary-container',
    packageName: 'com.sec.android.app.voicenote',
    version: '21.3.7',
    sizeMB: 118,
    category: 'Media',
    description: 'Record encrypted audio memos directly into the Knox partition.',
  },
];

// Baseline storage in GB matching design's 14.8 GB / 64 GB ratio while responding dynamically to adds/removals
export function computeVaultMetrics(state: VaultState) {
  const initialAppsMB = INITIAL_VAULT_STATE.apps.reduce((sum, app) => sum + app.sizeMB, 0);
  const currentAppsMB = state.apps.reduce((sum, app) => sum + app.sizeMB, 0);
  const appsDeltaGB = (currentAppsMB - initialAppsMB) / 1024;

  const initialPhotosMB = INITIAL_VAULT_STATE.photos.reduce((sum, p) => sum + p.sizeMB, 0);
  const currentPhotosMB = state.photos.reduce((sum, p) => sum + p.sizeMB, 0);
  const photosDeltaGB = (currentPhotosMB - initialPhotosMB) / 1024;

  const initialVideosMB = INITIAL_VAULT_STATE.videos.reduce((sum, v) => sum + v.sizeMB, 0);
  const currentVideosMB = state.videos.reduce((sum, v) => sum + v.sizeMB, 0);
  const videosDeltaGB = (currentVideosMB - initialVideosMB) / 1024;

  // Baseline breakdown matches 14.8 GB total (and visual bar segments from HTML: ~1/4, 1/3, 1/5)
  const appsGB = Math.max(0.2, 4.2 + appsDeltaGB);
  const photosGB = Math.max(0.1, 6.8 + photosDeltaGB);
  const videosGB = Math.max(0.1, 3.8 + videosDeltaGB);
  const totalUsedGB = Math.min(state.totalPartitionGB, appsGB + photosGB + videosGB);

  // Baseline counts match HTML: "6 items" (5 apps + 1 hidden slot note), "48 files", "7 clips"
  const appsCount = state.apps.length + 1;
  const photosCount = INITIAL_PHOTOS_BASE_COUNT + (state.photos.length - INITIAL_VAULT_STATE.photos.length);
  const videosCount = INITIAL_VIDEOS_BASE_COUNT + (state.videos.length - INITIAL_VAULT_STATE.videos.length);

  return {
    appsGB,
    photosGB,
    videosGB,
    totalUsedGB,
    totalPartitionGB: state.totalPartitionGB,
    appsCount: Math.max(0, state.apps.length),
    appsDisplayCount: Math.max(0, appsCount),
    photosCount: Math.max(0, photosCount),
    videosCount: Math.max(0, videosCount),
    appsBarPct: Math.min(48, (appsGB / state.totalPartitionGB) * 100 * 3.8),
    photosBarPct: Math.min(48, (photosGB / state.totalPartitionGB) * 100 * 3.1),
    videosBarPct: Math.min(35, (videosGB / state.totalPartitionGB) * 100 * 3.4),
  };
}
