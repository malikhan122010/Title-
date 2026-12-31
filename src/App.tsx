import { useEffect, useMemo, useState } from 'react';
import { AddToVaultSheet } from './components/AddToVaultSheet';
import { AppDetailModal } from './components/AppDetailModal';
import { DeviceSpecsView } from './components/DeviceSpecsView';
import { LockScreenView } from './components/LockScreenView';
import { MediaViewerModal } from './components/MediaViewerModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { StorageSummaryCard } from './components/StorageSummaryCard';
import { TileShiftGame } from './components/TileShiftGame';
import { VaultMediaImage } from './components/VaultMediaImage';
import { ACCENT_BADGE_CLASSES } from './components/accentStyles';
import { computeVaultMetrics, INITIAL_VAULT_STATE } from './data/initialVault';
import type {
  AppScreen,
  AvailableAppCandidate,
  PrivateAppItem,
  PrivatePhotoItem,
  PrivateVideoItem,
  ThemeMode,
  VaultState,
  VaultTab,
} from './types/vault';

const STORAGE_KEY = 's21u-private-space-vault-v1';
const THEME_KEY = 's21u-private-space-theme-v1';

function loadInitialVault(): VaultState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_VAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<VaultState>;
    return {
      ...INITIAL_VAULT_STATE,
      ...parsed,
      apps: Array.isArray(parsed.apps) ? parsed.apps : INITIAL_VAULT_STATE.apps,
      photos: Array.isArray(parsed.photos) ? parsed.photos : INITIAL_VAULT_STATE.photos,
      videos: Array.isArray(parsed.videos)
        ? parsed.videos.map((v) => ({ ...v, videoUrl: undefined }))
        : INITIAL_VAULT_STATE.videos,
      notes: Array.isArray(parsed.notes) ? parsed.notes : INITIAL_VAULT_STATE.notes,
    };
  } catch {
    return INITIAL_VAULT_STATE;
  }
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [vault, setVault] = useState<VaultState>(loadInitialVault);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [screen, setScreen] = useState<AppScreen>('game');
  const [isLocked, setIsLocked] = useState(false);
  const [activeTab, setActiveTab] = useState<VaultTab>('apps');

  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [addSheetMode, setAddSheetMode] = useState<'apps' | 'photo' | 'video'>('apps');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pinDraft, setPinDraft] = useState('');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [viewerPhotoId, setViewerPhotoId] = useState<string | null>(null);
  const [viewerVideoId, setViewerVideoId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Persist vault state
  useEffect(() => {
    try {
      const serializable: VaultState = {
        ...vault,
        // Avoid storing transient blob object URLs
        videos: vault.videos.map((v) => ({ ...v, videoUrl: undefined })),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Storage quota exceeded when importing very large images — keep in-memory state working
    }
  }, [vault]);

  // Sync dual theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#10131B' : '#F9F9FF');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Escape closes active overlays
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAddSheetOpen(false);
        setSettingsOpen(false);
        setSelectedAppId(null);
        setViewerPhotoId(null);
        setViewerVideoId(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }

  const metrics = useMemo(() => computeVaultMetrics(vault), [vault]);

  const selectedApp = useMemo(
    () => vault.apps.find((a) => a.id === selectedAppId) ?? null,
    [vault.apps, selectedAppId]
  );

  const viewerPhoto = useMemo(
    () => vault.photos.find((p) => p.id === viewerPhotoId) ?? null,
    [vault.photos, viewerPhotoId]
  );

  const viewerVideo = useMemo(
    () => vault.videos.find((v) => v.id === viewerVideoId) ?? null,
    [vault.videos, viewerVideoId]
  );

  function handleLockVault() {
    setSelectedAppId(null);
    setViewerPhotoId(null);
    setViewerVideoId(null);
    setAddSheetOpen(false);
    setSettingsOpen(false);
    setIsLocked(true);
    setScreen('locked');
  }

  function handleUnlockVault() {
    setIsLocked(false);
    setScreen('private-space');
    showToast('Private Space unlocked');
  }

  function handleOpenPrivateSpaceFromSpecs() {
    setScreen(isLocked ? 'locked' : 'private-space');
  }

  function openAddSheet(mode: 'apps' | 'photo' | 'video') {
    setAddSheetMode(mode);
    setAddSheetOpen(true);
  }

  function handleAddApp(candidate: AvailableAppCandidate) {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const newApp: PrivateAppItem = {
      ...candidate,
      notificationsHidden: true,
      biometricRequired: true,
      addedAt: today,
      previewType: 'generic',
    };
    setVault((prev) => ({
      ...prev,
      apps: [...prev.apps, newApp],
    }));
    setActiveTab('apps');
    showToast(`${candidate.name} moved to Private Space`);
  }

  function handleUpdateApp(updated: PrivateAppItem) {
    setVault((prev) => ({
      ...prev,
      apps: prev.apps.map((a) => (a.id === updated.id ? updated : a)),
    }));
  }

  function handleRemoveApp(appId: string) {
    const removed = vault.apps.find((a) => a.id === appId);
    setVault((prev) => ({
      ...prev,
      apps: prev.apps.filter((a) => a.id !== appId),
    }));
    if (removed) showToast(`${removed.name} removed from Private Space`);
  }

  function handleAddPhoto(photo: PrivatePhotoItem) {
    setVault((prev) => ({
      ...prev,
      photos: [photo, ...prev.photos],
    }));
    setActiveTab('photos');
    showToast('Photo encrypted in Private Space');
  }

  function handleRemovePhoto(photoId: string) {
    setVault((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== photoId),
    }));
    showToast('Photo removed from vault');
  }

  function handleAddVideo(video: PrivateVideoItem) {
    setVault((prev) => ({
      ...prev,
      videos: [video, ...prev.videos],
    }));
    setActiveTab('videos');
    showToast('Video encrypted in Private Space');
  }

  function handleRemoveVideo(videoId: string) {
    setVault((prev) => ({
      ...prev,
      videos: prev.videos.filter((v) => v.id !== videoId),
    }));
    showToast('Video removed from vault');
  }

  function handleAddNote(title: string, body: string) {
    const updatedAt = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    setVault((prev) => ({
      ...prev,
      notes: [
        {
          id: `note-${Date.now()}`,
          title,
          body: body || 'Saved offline inside Vault Notes.',
          updatedAt,
        },
        ...prev.notes,
      ],
    }));
    showToast('Encrypted note saved');
  }

  function handleDeleteNote(noteId: string) {
    setVault((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  }

  // Screen 0 (Default Front Door): Tile Shift puzzle game — tapping "Tile Shift" 5 times opens Private Space
  if (screen === 'game') {
    return (
      <>
        <TileShiftGame
          theme={theme}
          onUnlockSecretSpace={handleOpenPrivateSpaceFromSpecs}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        />
        <OfflineIndicator />
      </>
    );
  }

  // Screen 1: Lock Screen
  if (screen === 'locked') {
    return (
      <>
        <LockScreenView
          expectedPin={vault.pin}
          onUnlock={handleUnlockVault}
          onBackToSpecs={() => setScreen('game')}
        />
        <OfflineIndicator />
      </>
    );
  }

  // Screen 2: Device Specifications (accessible from inside Private Space settings)
  if (screen === 'device-specs') {
    return (
      <>
        <DeviceSpecsView
          theme={theme}
          onUnlockSecretSpace={handleOpenPrivateSpaceFromSpecs}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onBack={() => setScreen('private-space')}
        />
        <OfflineIndicator />
      </>
    );
  }

  // Screen 3 (Default): Private Space — faithful reproduction of design/Private_Space.html
  // Mobile (390px) matches single-column layout faithfully; Desktop expands cleanly into 2-column layout
  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-between animate-surface-enter">
      <div className="w-full max-w-[430px] lg:max-w-5xl mx-auto px-page-margin lg:px-8 pb-gutter-xl flex-1 flex flex-col justify-between">
        <div className="flex flex-col gap-gutter-lg lg:gap-6">
          {/* One UI Private Space Header */}
          <header className="pt-gutter-xl pb-gutter-xs flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => setScreen('game')}
                aria-label="Hide Private Space and return to game"
                className="inline-flex items-center justify-center w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-surface-container-low text-on-surface transition-colors duration-100 ease-out hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  arrow_back
                </span>
              </button>

              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  aria-label="Vault settings"
                  className="inline-flex items-center justify-center w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-surface-container-low text-on-surface transition-colors duration-100 ease-out hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    tune
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                  className="hidden sm:inline-flex items-center justify-center w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-surface-container-low text-on-surface transition-colors duration-100 ease-out hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {theme === 'dark' ? 'light_mode' : 'dark_mode'}
                  </span>
                </button>

                <span className="inline-flex items-center gap-gutter-xs rounded-full bg-surface-container-low px-gutter-md py-gutter-xs text-primary">
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                    verified_user
                  </span>
                  <span className="font-label text-label-sm font-medium whitespace-nowrap">
                    Knox Isolated
                  </span>
                </span>

                <button
                  type="button"
                  onClick={handleLockVault}
                  aria-label="Lock Private Space"
                  className="inline-flex items-center justify-center w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-primary text-on-primary transition-colors duration-100 ease-out hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    lock
                  </span>
                </button>
              </div>
            </div>

            {/* Title (mobile position, also shown cleanly at top-left on desktop) */}
            <div className="pt-gutter-xs flex flex-col gap-gutter-xs lg:hidden">
              <span className="font-label text-label-md font-medium text-primary">
                SM-G998B/DS · Encrypted Partition
              </span>
              <h1 className="font-display text-display-lg-mobile font-semibold text-on-surface text-balance">
                Private Space
              </h1>
            </div>
          </header>

          {/* Responsive Body Grid: stacked on mobile, 2-column asymmetric split on desktop */}
          <div className="flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
            {/* Left / Summary Column */}
            <div className="flex flex-col gap-gutter-lg lg:col-span-4 lg:sticky lg:top-8">
              <div className="hidden lg:flex flex-col gap-1.5">
                <span className="font-label text-label-md font-medium text-primary">
                  SM-G998B/DS · Encrypted Partition
                </span>
                <h1 className="font-display text-display-lg font-semibold text-on-surface text-balance">
                  Private Space
                </h1>
              </div>

              <StorageSummaryCard
                metrics={metrics}
                activeTab={activeTab}
                onSelectTab={setActiveTab}
              />

              {/* Desktop Primary CTA & Device specs shortcut */}
              <div className="hidden lg:flex flex-col gap-gutter-sm pt-1">
                <button
                  type="button"
                  onClick={() =>
                    openAddSheet(
                      activeTab === 'photos'
                        ? 'photo'
                        : activeTab === 'videos'
                        ? 'video'
                        : 'apps'
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-md font-label text-label-lg font-semibold transition-colors duration-100 ease-out hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add
                  </span>
                  <span>Add private apps or media</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-surface-container-low text-on-surface-variant px-gutter-lg py-2.5 font-label text-label-md font-medium transition-colors duration-100 hover:bg-surface-container-high hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    tune
                  </span>
                  <span>Vault PIN &amp; auto-lock</span>
                </button>
              </div>
            </div>

            {/* Right / Main Tabs & Content Column */}
            <main className="flex flex-col gap-gutter-lg lg:col-span-8">
              <div className="w-full">
                {/* Category Tabs: Apps / Photos / Videos */}
                <div
                  role="tablist"
                  aria-label="Private space categories"
                  className="grid grid-cols-3 gap-gutter-xs rounded-full bg-surface-container p-gutter-xs"
                >
                  {(
                    [
                      { id: 'apps', label: 'Apps', icon: 'apps' },
                      { id: 'photos', label: 'Photos', icon: 'photo_library' },
                      { id: 'videos', label: 'Videos', icon: 'movie' },
                    ] as const
                  ).map((tab) => {
                    const isSelected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        id={`tab-${tab.id}`}
                        type="button"
                        aria-selected={isSelected}
                        aria-controls={`panel-${tab.id}`}
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center justify-center gap-gutter-xs rounded-full py-gutter-sm px-gutter-md font-label text-label-lg font-semibold transition-colors duration-100 ease-out whitespace-nowrap focus-visible:outline-2 focus-visible:outline-primary ${
                          isSelected
                            ? 'bg-surface-container-lowest text-primary shadow-xs dark:shadow-none'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {tab.icon}
                        </span>
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Apps Panel */}
                {activeTab === 'apps' && (
                  <div
                    role="tabpanel"
                    id="panel-apps"
                    aria-labelledby="tab-apps"
                    tabIndex={0}
                    className="mt-gutter-lg flex flex-col gap-gutter-md animate-surface-enter"
                  >
                    <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-4 gap-gutter-md items-stretch">
                      {vault.apps.map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => setSelectedAppId(app.id)}
                          className="h-full min-h-[112px] rounded-xl bg-surface-container-lowest p-gutter-md flex flex-col items-center justify-center gap-gutter-sm transition-colors duration-100 ease-out hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary shadow-sm shadow-black/5 dark:shadow-none"
                        >
                          <span
                            className={`w-12 h-12 rounded-md inline-flex items-center justify-center ${ACCENT_BADGE_CLASSES[app.accent]}`}
                          >
                            <span
                              className="material-symbols-outlined text-headline-md"
                              aria-hidden="true"
                            >
                              {app.icon}
                            </span>
                          </span>
                          <span className="font-label text-label-md font-medium text-on-surface text-center leading-tight">
                            {app.name}
                          </span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => openAddSheet('apps')}
                        className="h-full min-h-[112px] rounded-xl bg-surface-container-low p-gutter-md flex flex-col items-center justify-center gap-gutter-sm border border-dashed border-outline-variant transition-colors duration-100 ease-out hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <span className="w-12 h-12 rounded-md bg-surface-container-lowest text-primary inline-flex items-center justify-center">
                          <span
                            className="material-symbols-outlined text-headline-md"
                            aria-hidden="true"
                          >
                            add
                          </span>
                        </span>
                        <span className="font-label text-label-md font-medium text-primary text-center leading-tight">
                          Hide app
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Photos Panel */}
                {activeTab === 'photos' && (
                  <div
                    role="tabpanel"
                    id="panel-photos"
                    aria-labelledby="tab-photos"
                    tabIndex={0}
                    className="mt-gutter-lg flex flex-col gap-gutter-md animate-surface-enter"
                  >
                    <div className="grid grid-cols-3 gap-gutter-sm lg:gap-gutter-md">
                      {vault.photos.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setViewerPhotoId(photo.id)}
                          aria-label={`View ${photo.title}`}
                          className="group relative rounded-md overflow-hidden bg-surface-container-lowest aspect-[4/5] sm:aspect-square lg:aspect-[4/3] focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          <VaultMediaImage
                            src={photo.src}
                            alt={photo.title}
                            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                            fallbackIcon="photo"
                            fallbackLabel={photo.title}
                          />
                          <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-inverse-surface/80 text-inverse-on-surface inline-flex items-center justify-center">
                            <span
                              className="material-symbols-outlined text-label-sm"
                              aria-hidden="true"
                            >
                              lock
                            </span>
                          </span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => openAddSheet('photo')}
                        className="rounded-md bg-surface-container-low border border-dashed border-outline-variant aspect-[4/5] sm:aspect-square lg:aspect-[4/3] flex flex-col items-center justify-center gap-1.5 text-primary hover:bg-surface-container transition-colors"
                      >
                        <span
                          className="material-symbols-outlined text-headline-md"
                          aria-hidden="true"
                        >
                          add_photo_alternate
                        </span>
                        <span className="font-label text-label-sm font-medium">Add photo</span>
                      </button>
                    </div>

                    <div className="font-label text-label-sm text-on-surface-variant px-0.5 tabular-nums">
                      Showing {vault.photos.length} featured · {metrics.photosCount} encrypted files total
                    </div>
                  </div>
                )}

                {/* Videos Panel */}
                {activeTab === 'videos' && (
                  <div
                    role="tabpanel"
                    id="panel-videos"
                    aria-labelledby="tab-videos"
                    tabIndex={0}
                    className="mt-gutter-lg flex flex-col gap-gutter-md animate-surface-enter"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                      {vault.videos.map((video) => (
                        <article
                          key={video.id}
                          className="rounded-xl bg-surface-container-lowest overflow-hidden flex flex-col shadow-sm shadow-black/5 dark:shadow-none"
                        >
                          <button
                            type="button"
                            onClick={() => setViewerVideoId(video.id)}
                            className="group text-left w-full flex flex-col focus-visible:outline-2 focus-visible:outline-primary"
                          >
                            <div className="relative w-full overflow-hidden">
                              {video.videoUrl ? (
                                <video
                                  src={video.videoUrl}
                                  className="w-full h-44 object-cover bg-black"
                                  muted
                                />
                              ) : (
                                <VaultMediaImage
                                  src={video.thumbnail}
                                  alt={video.title}
                                  className="w-full h-44 object-cover transition-transform duration-200 group-hover:scale-105"
                                  fallbackIcon="movie"
                                  fallbackLabel={video.filename}
                                />
                              )}
                              <span className="absolute bottom-gutter-sm right-gutter-sm rounded-full bg-inverse-surface/90 text-inverse-on-surface px-gutter-sm py-gutter-xs font-mono text-label-sm tabular-nums">
                                {video.duration} · {video.quality}
                              </span>
                            </div>
                            <div className="p-gutter-md flex items-center justify-between gap-2 w-full">
                              <div className="flex flex-col gap-gutter-xs min-w-0">
                                <span className="font-title text-title-md font-semibold text-on-surface truncate">
                                  {video.filename}
                                </span>
                                <span className="font-mono text-mono-md font-medium text-on-surface-variant tabular-nums">
                                  {video.sizeMB} MB · Encrypted
                                </span>
                              </div>
                              <span
                                className="material-symbols-outlined text-primary text-headline-md shrink-0 group-hover:scale-110 transition-transform"
                                aria-hidden="true"
                              >
                                play_circle
                              </span>
                            </div>
                          </button>
                        </article>
                      ))}

                      <button
                        type="button"
                        onClick={() => openAddSheet('video')}
                        className="rounded-xl bg-surface-container-low border border-dashed border-outline-variant min-h-[212px] p-gutter-lg flex flex-col items-center justify-center gap-2 text-primary hover:bg-surface-container transition-colors"
                      >
                        <span
                          className="material-symbols-outlined text-headline-lg"
                          aria-hidden="true"
                        >
                          video_call
                        </span>
                        <span className="font-label text-label-md font-semibold">
                          Import encrypted video
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>

        {/* Mobile Primary Vault Action (matches Private_Space.html footer) */}
        <footer className="pt-gutter-xl lg:hidden">
          <button
            id="add-to-vault-btn"
            type="button"
            onClick={() =>
              openAddSheet(
                activeTab === 'photos'
                  ? 'photo'
                  : activeTab === 'videos'
                  ? 'video'
                  : 'apps'
              )
            }
            className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-md font-label text-label-lg font-semibold transition-colors duration-100 ease-out hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Add private apps or media</span>
          </button>
        </footer>
      </div>

      {/* Overlays */}
      <AddToVaultSheet
        isOpen={addSheetOpen}
        initialMode={addSheetMode}
        existingAppIds={vault.apps.map((a) => a.id)}
        onClose={() => setAddSheetOpen(false)}
        onAddApp={handleAddApp}
        onAddPhoto={handleAddPhoto}
        onAddVideo={handleAddVideo}
      />

      <AppDetailModal
        app={selectedApp}
        notes={vault.notes}
        onClose={() => setSelectedAppId(null)}
        onUpdateApp={handleUpdateApp}
        onRemoveApp={handleRemoveApp}
        onAddNote={handleAddNote}
        onDeleteNote={handleDeleteNote}
      />

      <MediaViewerModal
        photo={viewerPhoto}
        photos={vault.photos}
        video={viewerVideo}
        onClose={() => {
          setViewerPhotoId(null);
          setViewerVideoId(null);
        }}
        onSelectPhoto={(p) => setViewerPhotoId(p.id)}
        onRemovePhoto={handleRemovePhoto}
        onRemoveVideo={handleRemoveVideo}
      />

      {/* Vault Settings modal (PIN & auto-lock moved inside Private Space) */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vault-settings-title"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-xl sm:rounded-xl bg-surface-container-low text-on-surface p-gutter-lg flex flex-col gap-gutter-md animate-sheet-enter shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="vault-settings-title"
                className="font-display text-headline-md font-semibold text-on-surface"
              >
                Vault preferences
              </h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="rounded-xl bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-body text-body-md font-medium text-on-surface">
                    Auto-lock timer
                  </div>
                  <div className="font-label text-label-sm text-on-surface-variant">
                    Lock partition after inactivity
                  </div>
                </div>
                <select
                  value={vault.autoLockMinutes}
                  onChange={(e) => {
                    const minutes = Number(e.target.value);
                    setVault((prev) => ({ ...prev, autoLockMinutes: minutes }));
                    showToast(`Auto-lock set to ${minutes} min`);
                  }}
                  aria-label="Auto-lock timer"
                  className="rounded-full bg-surface-container-low px-3.5 py-2 font-mono text-label-md text-on-surface focus:outline-2 focus:outline-primary"
                >
                  <option value={1}>1 min</option>
                  <option value={5}>5 min</option>
                  <option value={15}>15 min</option>
                  <option value={30}>30 min</option>
                </select>
              </div>

              <div className="h-px bg-surface-container-high" />

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!/^\d{4}$/.test(pinDraft)) return;
                  setVault((prev) => ({ ...prev, pin: pinDraft }));
                  setPinDraft('');
                  showToast('Vault PIN updated');
                }}
                className="flex flex-col gap-2"
              >
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="vault-pin-input"
                    className="font-body text-body-md font-medium text-on-surface"
                  >
                    Change 4-digit PIN
                  </label>
                  <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                    Current: {vault.pin}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="vault-pin-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinDraft}
                    onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="New 4-digit PIN"
                    className="flex-1 rounded-full bg-surface-container-low px-4 py-2.5 font-mono text-mono-md text-on-surface tabular-nums focus:outline-2 focus:outline-primary"
                  />
                  <button
                    type="submit"
                    disabled={pinDraft.length !== 4}
                    className="rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-md font-semibold disabled:opacity-40"
                  >
                    Save
                  </button>
                </div>
              </form>

              <div className="h-px bg-surface-container-high" />

              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setScreen('device-specs');
                }}
                className="w-full flex items-center justify-between gap-2 text-left py-1 hover:text-primary transition-colors"
              >
                <div>
                  <div className="font-body text-body-md font-medium text-on-surface">
                    Device specifications
                  </div>
                  <div className="font-label text-label-sm text-on-surface-variant">
                    Galaxy S21 Ultra 5G · SM-G998B/DS
                  </div>
                </div>
                <span className="material-symbols-outlined text-title-md text-on-surface-variant" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightweight toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-inverse-surface text-inverse-on-surface px-5 py-2.5 font-label text-label-md font-medium shadow-lg whitespace-nowrap animate-surface-enter"
        >
          {toast}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
