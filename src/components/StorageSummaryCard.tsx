import type { VaultTab } from '../types/vault';

interface StorageMetrics {
  appsGB: number;
  photosGB: number;
  videosGB: number;
  totalUsedGB: number;
  totalPartitionGB: number;
  appsDisplayCount: number;
  photosCount: number;
  videosCount: number;
  appsBarPct: number;
  photosBarPct: number;
  videosBarPct: number;
}

interface StorageSummaryCardProps {
  metrics: StorageMetrics;
  activeTab: VaultTab;
  onSelectTab: (tab: VaultTab) => void;
}

export function StorageSummaryCard({
  metrics,
  activeTab,
  onSelectTab,
}: StorageSummaryCardProps) {
  const categories: Array<{
    tab: VaultTab;
    label: string;
    value: string;
    barClass: string;
    detail: string;
  }> = [
    {
      tab: 'apps',
      label: 'Apps',
      value: `${metrics.appsDisplayCount} ${metrics.appsDisplayCount === 1 ? 'item' : 'items'}`,
      barClass: 'bg-primary',
      detail: `${metrics.appsGB.toFixed(1)} GB`,
    },
    {
      tab: 'photos',
      label: 'Photos',
      value: `${metrics.photosCount} ${metrics.photosCount === 1 ? 'file' : 'files'}`,
      barClass: 'bg-secondary',
      detail: `${metrics.photosGB.toFixed(1)} GB`,
    },
    {
      tab: 'videos',
      label: 'Videos',
      value: `${metrics.videosCount} ${metrics.videosCount === 1 ? 'clip' : 'clips'}`,
      barClass: 'bg-tertiary',
      detail: `${metrics.videosGB.toFixed(1)} GB`,
    },
  ];

  // Ensure bar segments never overflow 100%
  const rawTotal = metrics.appsBarPct + metrics.photosBarPct + metrics.videosBarPct;
  const scale = rawTotal > 96 ? 96 / rawTotal : 1;

  return (
    <article className="w-full rounded-xl bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md shadow-sm shadow-black/5 dark:shadow-none">
      <div className="flex items-baseline justify-between gap-gutter-sm">
        <span className="font-title text-title-md font-semibold text-on-surface">
          Vault storage
        </span>
        <span className="font-mono text-mono-md font-medium text-primary tabular-nums whitespace-nowrap shrink-0">
          {metrics.totalUsedGB.toFixed(1)} GB / {metrics.totalPartitionGB} GB
        </span>
      </div>

      <div
        className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden flex gap-0.5"
        aria-label={`Storage used: ${metrics.totalUsedGB.toFixed(1)} GB of ${metrics.totalPartitionGB} GB`}
        role="progressbar"
        aria-valuenow={Math.round((metrics.totalUsedGB / metrics.totalPartitionGB) * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-2.5 bg-primary transition-[width] duration-300 ease-out"
          style={{ width: `${Math.max(4, metrics.appsBarPct * scale)}%` }}
        />
        <div
          className="h-2.5 bg-secondary transition-[width] duration-300 ease-out"
          style={{ width: `${Math.max(4, metrics.photosBarPct * scale)}%` }}
        />
        <div
          className="h-2.5 bg-tertiary transition-[width] duration-300 ease-out"
          style={{ width: `${Math.max(4, metrics.videosBarPct * scale)}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-gutter-sm">
        {categories.map((cat) => {
          const isActive = activeTab === cat.tab;
          return (
            <button
              key={cat.tab}
              type="button"
              onClick={() => onSelectTab(cat.tab)}
              className={`group flex flex-col items-start rounded-DEFAULT px-2 py-1.5 -mx-2 -my-1.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary ${
                isActive ? 'bg-surface-container-low' : 'hover:bg-surface-container-low/70'
              }`}
              aria-label={`View ${cat.label} (${cat.value}, ${cat.detail})`}
            >
              <span className="font-label text-label-sm font-medium text-on-surface-variant flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${cat.barClass} shrink-0`} aria-hidden="true" />
                {cat.label}
              </span>
              <span className="font-mono text-mono-md font-medium text-on-surface tabular-nums mt-0.5 whitespace-nowrap">
                {cat.value}
              </span>
            </button>
          );
        })}
      </div>
    </article>
  );
}
