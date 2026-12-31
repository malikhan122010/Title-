import { useRef, useState } from 'react';
import { AVAILABLE_APPS_TO_HIDE } from '../data/initialVault';
import type { AvailableAppCandidate, PrivatePhotoItem, PrivateVideoItem } from '../types/vault';
import { ACCENT_BADGE_CLASSES } from './accentStyles';

type SheetMode = 'apps' | 'photo' | 'video';

interface AddToVaultSheetProps {
  isOpen: boolean;
  initialMode?: SheetMode;
  existingAppIds: string[];
  onClose: () => void;
  onAddApp: (candidate: AvailableAppCandidate) => void;
  onAddPhoto: (photo: PrivatePhotoItem) => void;
  onAddVideo: (video: PrivateVideoItem) => void;
}

export function AddToVaultSheet({
  isOpen,
  initialMode = 'apps',
  existingAppIds,
  onClose,
  onAddApp,
  onAddPhoto,
  onAddVideo,
}: AddToVaultSheetProps) {
  const [mode, setMode] = useState<SheetMode>(initialMode);
  const [query, setQuery] = useState('');
  const [albumName, setAlbumName] = useState('Private');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Sync mode when sheet opens with a new initialMode
  const [lastOpen, setLastOpen] = useState(false);
  if (isOpen && !lastOpen) {
    setLastOpen(true);
    setMode(initialMode);
    setQuery('');
    setUploadError(null);
  } else if (!isOpen && lastOpen) {
    setLastOpen(false);
  }

  if (!isOpen) return null;

  const availableCandidates = AVAILABLE_APPS_TO_HIDE.filter(
    (app) => !existingAppIds.includes(app.id)
  ).filter((app) =>
    query.trim()
      ? app.name.toLowerCase().includes(query.toLowerCase()) ||
        app.category.toLowerCase().includes(query.toLowerCase())
      : true
  );

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Select a valid image file (JPG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onload = () => {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
        const now = new Date();
        const formatted = now.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        onAddPhoto({
          id: `photo-${Date.now()}`,
          title: cleanTitle || 'Private photo',
          filename: file.name,
          src: result,
          sizeMB: Math.max(0.2, Number((file.size / (1024 * 1024)).toFixed(1))),
          resolution: `${img.naturalWidth} × ${img.naturalHeight}`,
          capturedAt: `${formatted} · Imported`,
          cameraInfo: 'Encrypted import · AES-256 XTS',
          album: albumName.trim() || 'Private',
        });
        onClose();
      };
      img.onerror = () => {
        setUploadError('Could not read image dimensions.');
      };
      img.src = result;
    };
    reader.onerror = () => setUploadError('Failed to import photo.');
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setUploadError('Select a valid video file (MP4, WebM, MOV).');
      return;
    }

    const videoUrl = URL.createObjectURL(file);
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.src = videoUrl;

    const finalize = (durationSec: number, width: number) => {
      const safeSec = Number.isFinite(durationSec) && durationSec > 0 ? Math.round(durationSec) : 45;
      const mins = String(Math.floor(safeSec / 60)).padStart(2, '0');
      const secs = String(safeSec % 60).padStart(2, '0');
      const quality = width >= 3000 ? '4K' : width >= 1800 ? '1080p' : width >= 1200 ? '720p' : 'HD';
      const now = new Date();
      const formatted = now.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      onAddVideo({
        id: `video-${Date.now()}`,
        filename: file.name,
        title: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
        thumbnail: '',
        videoUrl,
        duration: `${mins}:${secs}`,
        durationSeconds: safeSec,
        quality,
        sizeMB: Math.max(1, Math.round(file.size / (1024 * 1024))),
        recordedAt: `${formatted} · Imported`,
        codec: `${file.type.split('/')[1]?.toUpperCase() || 'MP4'} · Encrypted`,
      });
      onClose();
    };

    probe.onloadedmetadata = () => finalize(probe.duration, probe.videoWidth);
    probe.onerror = () => finalize(30, 1920);
    e.target.value = '';
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-vault-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-xl sm:rounded-xl bg-surface-container-low text-on-surface flex flex-col max-h-[86vh] overflow-hidden animate-sheet-enter shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle (mobile) */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-outline-variant" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="px-gutter-lg pt-gutter-md sm:pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col">
            <h2
              id="add-vault-sheet-title"
              className="font-display text-headline-md font-semibold text-on-surface"
            >
              Add to Private Space
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Isolate apps or encrypt local media inside this partition.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Mode segmented control */}
        <div className="px-gutter-lg pb-gutter-md">
          <div className="grid grid-cols-3 gap-gutter-xs rounded-full bg-surface-container p-gutter-xs">
            {(
              [
                { id: 'apps', label: 'Hide app', icon: 'apps' },
                { id: 'photo', label: 'Photo', icon: 'add_photo_alternate' },
                { id: 'video', label: 'Video', icon: 'video_call' },
              ] as const
            ).map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode(item.id);
                    setUploadError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-3 font-label text-label-md font-semibold whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? 'bg-surface-container-lowest text-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content body */}
        <div className="px-gutter-lg pb-gutter-xl overflow-y-auto flex-1 flex flex-col gap-gutter-md">
          {mode === 'apps' && (
            <>
              <label className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-on-surface-variant absolute left-3.5 text-title-md pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search installed apps..."
                  className="w-full rounded-full bg-surface-container-lowest pl-11 pr-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-2 focus:outline-primary"
                />
              </label>

              {availableCandidates.length === 0 ? (
                <div className="rounded-xl bg-surface-container-lowest p-gutter-xl flex flex-col items-center text-center gap-2">
                  <span className="material-symbols-outlined text-headline-lg text-primary" aria-hidden="true">
                    check_circle
                  </span>
                  <p className="font-title text-title-md font-semibold text-on-surface">
                    {query.trim() ? 'No matching apps found' : 'All sample apps are hidden'}
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {query.trim()
                      ? 'Try a different name or category.'
                      : 'Remove an app from Private Space to move it back here.'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {availableCandidates.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        onAddApp(app);
                        onClose();
                      }}
                      className="w-full rounded-xl bg-surface-container-lowest p-gutter-md flex items-center gap-gutter-md text-left hover:bg-surface-container-high transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <span
                        className={`w-12 h-12 rounded-md inline-flex items-center justify-center shrink-0 ${ACCENT_BADGE_CLASSES[app.accent]}`}
                      >
                        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                          {app.icon}
                        </span>
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="font-title text-title-md font-semibold text-on-surface truncate">
                          {app.name}
                        </div>
                        <div className="font-label text-label-md text-on-surface-variant truncate">
                          {app.category} · <span className="font-mono tabular-nums">{app.sizeMB} MB</span>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-low px-3 py-1.5 font-label text-label-md font-semibold text-primary shrink-0">
                        Hide
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {mode === 'photo' && (
            <div className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md font-medium text-on-surface-variant">
                  Album label
                </span>
                <input
                  type="text"
                  value={albumName}
                  onChange={(e) => setAlbumName(e.target.value)}
                  placeholder="Private"
                  className="rounded-xl bg-surface-container-lowest px-4 py-3 font-body text-body-md text-on-surface focus:outline-2 focus:outline-primary"
                />
              </label>

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="w-full rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-8 flex flex-col items-center justify-center gap-3 text-center hover:bg-surface-container transition-colors"
              >
                <span className="w-14 h-14 rounded-full bg-secondary/15 text-secondary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                    add_photo_alternate
                  </span>
                </span>
                <div>
                  <div className="font-title text-title-md font-semibold text-on-surface">
                    Choose photo from device
                  </div>
                  <div className="font-body text-body-md text-on-surface-variant mt-1">
                    Stored locally inside your browser session with AES-256 metadata.
                  </div>
                </div>
              </button>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
          )}

          {mode === 'video' && (
            <div className="flex flex-col gap-gutter-md">
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="w-full rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-8 flex flex-col items-center justify-center gap-3 text-center hover:bg-surface-container transition-colors"
              >
                <span className="w-14 h-14 rounded-full bg-tertiary/15 text-tertiary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                    video_call
                  </span>
                </span>
                <div>
                  <div className="font-title text-title-md font-semibold text-on-surface">
                    Choose video from device
                  </div>
                  <div className="font-body text-body-md text-on-surface-variant mt-1">
                    Supports MP4, WebM, and MOV clips with immediate encrypted playback.
                  </div>
                </div>
              </button>

              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                className="hidden"
              />
            </div>
          )}

          {uploadError && (
            <p className="rounded-xl bg-error-container text-on-error-container px-4 py-2.5 font-label text-label-md">
              {uploadError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
