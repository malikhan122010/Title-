import { useEffect, useState } from 'react';
import type { PrivatePhotoItem, PrivateVideoItem } from '../types/vault';
import { VaultMediaImage } from './VaultMediaImage';

interface MediaViewerModalProps {
  photo: PrivatePhotoItem | null;
  photos: PrivatePhotoItem[];
  video: PrivateVideoItem | null;
  onClose: () => void;
  onSelectPhoto: (photo: PrivatePhotoItem) => void;
  onRemovePhoto: (photoId: string) => void;
  onRemoveVideo: (videoId: string) => void;
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function MediaViewerModal({
  photo,
  photos,
  video,
  onClose,
  onSelectPhoto,
  onRemovePhoto,
  onRemoveVideo,
}: MediaViewerModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setElapsed(0);
  }, [video?.id, photo?.id]);

  // Simulated timer for preview video when no real HTML5 blob URL exists
  useEffect(() => {
    if (!video || video.videoUrl || !isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= video.durationSeconds) {
          setIsPlaying(false);
          return video.durationSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [video, isPlaying]);

  if (!photo && !video) return null;

  const photoIndex = photo ? photos.findIndex((p) => p.id === photo.id) : -1;
  const hasPrev = photoIndex > 0;
  const hasNext = photoIndex >= 0 && photoIndex < photos.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={photo ? photo.title : video?.filename}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-surface-container-low text-on-surface overflow-hidden flex flex-col max-h-[92vh] animate-surface-enter shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm border-b border-surface-container-high">
          <div className="min-w-0">
            <h2 className="font-title text-title-md font-semibold text-on-surface truncate">
              {photo ? photo.title : video?.filename}
            </h2>
            <p className="font-mono text-label-sm text-on-surface-variant tabular-nums truncate">
              {photo
                ? `${photo.resolution} · ${photo.sizeMB.toFixed(1)} MB · Encrypted`
                : `${video?.duration} · ${video?.quality} · ${video?.sizeMB} MB`}
            </p>
          </div>
          <div className="flex items-center gap-gutter-xs shrink-0">
            <button
              type="button"
              onClick={() => {
                if (photo) onRemovePhoto(photo.id);
                if (video) onRemoveVideo(video.id);
                onClose();
              }}
              aria-label="Remove from Private Space"
              className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-error-container/30 transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                delete
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close viewer"
              className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        {/* Media display */}
        <div className="relative bg-black flex items-center justify-center overflow-hidden min-h-[240px] max-h-[60vh]">
          {photo && (
            <>
              <VaultMediaImage
                src={photo.src}
                alt={photo.title}
                className="w-full max-h-[60vh] object-contain"
                fallbackIcon="photo"
                fallbackLabel={photo.title}
              />
              {hasPrev && (
                <button
                  type="button"
                  onClick={() => onSelectPhoto(photos[photoIndex - 1])}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface-container-lowest/80 text-on-surface inline-flex items-center justify-center hover:bg-surface-container-lowest transition-colors"
                >
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
              )}
              {hasNext && (
                <button
                  type="button"
                  onClick={() => onSelectPhoto(photos[photoIndex + 1])}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface-container-lowest/80 text-on-surface inline-flex items-center justify-center hover:bg-surface-container-lowest transition-colors"
                >
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              )}
            </>
          )}

          {video && video.videoUrl && (
            <video
              src={video.videoUrl}
              controls
              autoPlay
              className="w-full max-h-[60vh] object-contain"
            />
          )}

          {video && !video.videoUrl && (
            <div className="relative w-full">
              <VaultMediaImage
                src={video.thumbnail}
                alt={video.title}
                className={`w-full h-64 sm:h-80 object-cover transition-transform duration-500 ${
                  isPlaying ? 'scale-105' : 'scale-100'
                }`}
                fallbackIcon="movie"
                fallbackLabel={video.filename}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-between p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-sm text-white/90 tabular-nums">
                    {isPlaying ? 'Playing encrypted preview' : 'Paused'}
                  </span>
                  <span className="font-mono text-label-sm text-white/90 tabular-nums">
                    {video.quality}
                  </span>
                </div>

                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (elapsed >= video.durationSeconds) setElapsed(0);
                      setIsPlaying((p) => !p);
                    }}
                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    className="w-16 h-16 rounded-full bg-primary text-on-primary inline-flex items-center justify-center hover:bg-primary-container transition-colors shadow-lg"
                  >
                    <span className="material-symbols-outlined icon-filled text-display-lg-mobile" aria-hidden="true">
                      {isPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-label-sm text-white tabular-nums w-11">
                    {formatSeconds(elapsed)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={video.durationSeconds}
                    value={elapsed}
                    onChange={(e) => setElapsed(Number(e.target.value))}
                    aria-label="Video timeline"
                    className="flex-1 accent-primary h-1.5 cursor-pointer"
                  />
                  <span className="font-mono text-label-sm text-white/80 tabular-nums w-11 text-right">
                    {video.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                    className="w-8 h-8 rounded-full text-white inline-flex items-center justify-center hover:bg-white/15 transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {isMuted ? 'volume_off' : 'volume_up'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Metadata footer */}
        <div className="px-gutter-lg py-gutter-md bg-surface-container-lowest flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-on-surface-variant font-label text-label-md">
          <span>{photo ? photo.capturedAt : video?.recordedAt}</span>
          <span className="font-mono text-label-sm tabular-nums">
            {photo ? photo.cameraInfo : video?.codec}
          </span>
        </div>
      </div>
    </div>
  );
}
