import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Hide completely when already running as an installed home-screen app
  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-container-low text-primary py-2.5 px-4 font-label text-label-md font-semibold hover:bg-surface-container-high transition-colors whitespace-nowrap shrink-0"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          download
        </span>
        <span>Install app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-container-low text-primary py-2.5 px-4 font-label text-label-md font-semibold hover:bg-surface-container-high transition-colors whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_to_home_screen
          </span>
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-t-xl sm:rounded-xl bg-surface-container-low text-on-surface p-gutter-lg flex flex-col gap-gutter-md animate-sheet-enter shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="ios-install-title"
                  className="font-display text-headline-md font-semibold text-on-surface"
                >
                  Add to Home Screen
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <ol className="flex flex-col gap-2.5 font-body text-body-md text-on-surface-variant">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-label-md text-primary tabular-nums mt-0.5">1.</span>
                  <span>
                    Tap the <strong className="text-on-surface">Share</strong> button in Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-label-md text-primary tabular-nums mt-0.5">2.</span>
                  <span>
                    Scroll down and tap <strong className="text-on-surface">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-label-md text-primary tabular-nums mt-0.5">3.</span>
                  <span>
                    Tap <strong className="text-on-surface">Add</strong> to launch Tile Shift full screen.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-full bg-primary text-on-primary py-2.5 font-label text-label-lg font-semibold"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
