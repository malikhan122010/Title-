import { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../types/vault';

interface DeviceSpecsViewProps {
  theme: ThemeMode;
  onUnlockSecretSpace: () => void;
  onToggleTheme: () => void;
  onBack?: () => void;
}

const HARDWARE_SECTIONS = [
  {
    title: 'Display & Chassis',
    icon: 'smartphone',
    rows: [
      { label: 'Panel', value: '6.8" Dynamic AMOLED 2X' },
      { label: 'Resolution', value: '3200 × 1440 (WQHD+)' },
      { label: 'Refresh rate', value: '10–120 Hz Adaptive LTPO' },
      { label: 'Peak brightness', value: '1,500 nits (HDR10+)' },
    ],
  },
  {
    title: 'Compute & Memory',
    icon: 'memory',
    rows: [
      { label: 'SoC', value: 'Exynos 2100 (5 nm)' },
      { label: 'Memory', value: '12 GB LPDDR5' },
      { label: 'Storage', value: '256 GB UFS 3.1' },
      { label: 'Software', value: 'One UI 6.1 · Android 14' },
    ],
  },
  {
    title: 'Camera System',
    icon: 'photo_camera',
    rows: [
      { label: 'Wide', value: '108 MP · f/1.8 · OIS' },
      { label: 'Ultra Wide', value: '12 MP · f/2.2 · Dual Pixel' },
      { label: 'Telephoto 1', value: '10 MP · 3× optical · f/2.4' },
      { label: 'Periscope', value: '10 MP · 10× optical · f/4.9' },
    ],
  },
  {
    title: 'Knox & Security',
    icon: 'shield_lock',
    rows: [
      { label: 'Platform', value: 'Samsung Knox 3.10' },
      { label: 'Partition cipher', value: 'AES-256 XTS hardware' },
      { label: 'Biometrics', value: 'Ultrasonic Fingerprint 3D' },
      { label: 'Secure Element', value: 'CC EAL5+ embedded' },
    ],
  },
];

const TAP_THRESHOLD = 5;
const TAP_RESET_MS = 2200;

export function DeviceSpecsView({
  theme,
  onUnlockSecretSpace,
  onToggleTheme,
  onBack,
}: DeviceSpecsViewProps) {
  const [tapCount, setTapCount] = useState(0);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  function handleDeviceNameTap() {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }

    const nextCount = tapCount + 1;
    if (nextCount >= TAP_THRESHOLD) {
      setTapCount(0);
      resetTimerRef.current = null;
      onUnlockSecretSpace();
      return;
    }

    setTapCount(nextCount);
    resetTimerRef.current = window.setTimeout(() => {
      setTapCount(0);
      resetTimerRef.current = null;
    }, TAP_RESET_MS);
  }

  const totalDeviceGB = 256;
  const systemGB = 38.4;
  const appsAndMediaGB = 92.6;
  const usedGB = systemGB + appsAndMediaGB;
  const availableGB = totalDeviceGB - usedGB;
  const systemPct = (systemGB / totalDeviceGB) * 100;
  const appsPct = (appsAndMediaGB / totalDeviceGB) * 100;

  return (
    <div className="min-h-screen bg-surface text-on-surface animate-surface-enter">
      <div className="max-w-5xl mx-auto px-page-margin lg:px-8 pb-section flex flex-col gap-gutter-lg lg:gap-6">
        {/* Header */}
        <header className="pt-gutter-xl pb-gutter-xs flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Back to Private Space"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
              )}
              <span className="font-label text-label-md font-medium text-on-surface-variant">
                Device Specifications
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3.5 h-11 font-label text-label-md font-medium text-on-surface hover:bg-surface-container-high transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>

          <div className="pt-gutter-xs flex flex-col gap-gutter-xs items-start">
            <span className="font-label text-label-md font-medium text-primary">
              SM-G998B/DS · Phantom Black · 5G
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg font-semibold text-on-surface text-balance">
              <button
                type="button"
                onClick={handleDeviceNameTap}
                className="text-left select-none focus-visible:outline-2 focus-visible:outline-primary rounded-sm active:opacity-80 transition-opacity cursor-default"
              >
                Galaxy S21 Ultra 5G
              </button>
            </h1>
          </div>
        </header>

        {/* Device Storage Card */}
        <article className="rounded-xl bg-surface-container-lowest p-gutter-lg lg:p-6 flex flex-col gap-gutter-md shadow-sm shadow-black/5 dark:shadow-none">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <span className="font-title text-title-md font-semibold text-on-surface">
              Internal storage
            </span>
            <span className="font-mono text-mono-md font-medium text-primary tabular-nums whitespace-nowrap shrink-0">
              {usedGB.toFixed(1)} GB / {totalDeviceGB} GB
            </span>
          </div>

          <div
            className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden flex gap-0.5"
            aria-hidden="true"
          >
            <div className="h-2.5 bg-outline/60" style={{ width: `${systemPct}%` }} />
            <div className="h-2.5 bg-secondary" style={{ width: `${appsPct}%` }} />
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm">
            <div className="flex flex-col">
              <span className="font-label text-label-sm font-medium text-on-surface-variant flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-outline/60 shrink-0" aria-hidden="true" />
                System
              </span>
              <span className="font-mono text-mono-md font-medium text-on-surface tabular-nums mt-0.5">
                {systemGB.toFixed(1)} GB
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-sm font-medium text-on-surface-variant flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0" aria-hidden="true" />
                Apps &amp; media
              </span>
              <span className="font-mono text-mono-md font-medium text-on-surface tabular-nums mt-0.5">
                {appsAndMediaGB.toFixed(1)} GB
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-sm font-medium text-on-surface-variant">
                Available
              </span>
              <span className="font-mono text-mono-md font-medium text-on-surface tabular-nums mt-0.5">
                {availableGB.toFixed(1)} GB
              </span>
            </div>
          </div>
        </article>

        {/* Hardware specification cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {HARDWARE_SECTIONS.map((section) => (
            <article
              key={section.title}
              className="rounded-xl bg-surface-container-lowest p-gutter-lg lg:p-6 flex flex-col gap-gutter-md shadow-sm shadow-black/5 dark:shadow-none"
            >
              <div className="flex items-center gap-gutter-sm">
                <span className="w-9 h-9 rounded-DEFAULT bg-surface-container-low text-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {section.icon}
                  </span>
                </span>
                <h2 className="font-title text-title-md font-semibold text-on-surface">
                  {section.title}
                </h2>
              </div>

              <dl className="flex flex-col divide-y divide-surface-container-high">
                {section.rows.map((row) => (
                  <div key={row.label} className="py-2.5 flex items-baseline justify-between gap-4">
                    <dt className="font-label text-label-md text-on-surface-variant shrink-0">
                      {row.label}
                    </dt>
                    <dd className="font-mono text-mono-md text-on-surface text-right tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
