import { useEffect, useState } from 'react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] inline-flex items-center gap-2 rounded-full bg-inverse-surface text-inverse-on-surface px-4 py-2 font-label text-label-md font-medium shadow-lg whitespace-nowrap"
    >
      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
        cloud_off
      </span>
      <span>Offline mode — running locally</span>
    </div>
  );
}
