import { useState } from 'react';

interface LockScreenViewProps {
  expectedPin: string;
  onUnlock: () => void;
  onBackToSpecs: () => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del'] as const;

export function LockScreenView({
  expectedPin,
  onUnlock,
  onBackToSpecs,
}: LockScreenViewProps) {
  const [entered, setEntered] = useState('');
  const [errorShake, setErrorShake] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scanningBio, setScanningBio] = useState(false);

  function triggerBiometricUnlock() {
    if (scanningBio) return;
    setScanningBio(true);
    setErrorMessage(null);
    window.setTimeout(() => {
      setScanningBio(false);
      onUnlock();
    }, 520);
  }

  function handleKey(key: (typeof KEYPAD_KEYS)[number]) {
    if (key === 'bio') {
      triggerBiometricUnlock();
      return;
    }
    if (key === 'del') {
      setEntered((prev) => prev.slice(0, -1));
      setErrorMessage(null);
      return;
    }
    if (entered.length >= 4) return;

    const next = entered + key;
    setEntered(next);
    setErrorMessage(null);

    if (next.length === 4) {
      if (next === expectedPin) {
        window.setTimeout(() => {
          setEntered('');
          onUnlock();
        }, 120);
      } else {
        setErrorShake(true);
        setErrorMessage('Incorrect PIN. Try again.');
        window.setTimeout(() => {
          setErrorShake(false);
          setEntered('');
        }, 420);
      }
    }
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-between px-page-margin pb-gutter-xl max-w-md mx-auto animate-surface-enter">
      <header className="pt-gutter-xl flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToSpecs}
          aria-label="Back"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-low text-on-surface transition-colors hover:bg-surface-container-high"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <span className="inline-flex items-center gap-gutter-xs rounded-full bg-surface-container-low px-gutter-md py-1.5 text-primary">
          <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
            verified_user
          </span>
          <span className="font-label text-label-sm font-medium">Knox Isolated</span>
        </span>
      </header>

      <main className="flex flex-col items-center text-center gap-gutter-lg my-auto py-8">
        <div className="w-16 h-16 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary">
          <span className="material-symbols-outlined text-display-lg-mobile" aria-hidden="true">
            {scanningBio ? 'fingerprint' : 'lock'}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md font-medium text-primary">
            SM-G998B/DS · Encrypted Partition
          </span>
          <h1 className="font-display text-display-lg-mobile font-semibold text-on-surface text-balance">
            Private Space locked
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-xs mx-auto">
            Enter your 4-digit PIN or tap fingerprint to decrypt. Default PIN is{' '}
            <span className="font-mono text-primary tabular-nums">{expectedPin}</span>.
          </p>
        </div>

        {/* PIN dots */}
        <div
          className={`flex items-center justify-center gap-4 py-2 ${
            errorShake ? 'animate-shake-pin' : ''
          }`}
          aria-label={`${entered.length} of 4 digits entered`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < entered.length;
            return (
              <span
                key={idx}
                className={`w-3.5 h-3.5 rounded-full transition-colors duration-150 ${
                  errorShake
                    ? 'bg-error'
                    : filled
                    ? 'bg-primary'
                    : 'bg-surface-container-highest'
                }`}
              />
            );
          })}
        </div>

        <div className="h-5 flex items-center justify-center">
          {errorMessage ? (
            <span className="font-label text-label-md text-error">{errorMessage}</span>
          ) : scanningBio ? (
            <span className="font-label text-label-md text-primary">
              Verifying ultrasonic fingerprint...
            </span>
          ) : null}
        </div>

        {/* Numeric keypad */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[280px] pt-2">
          {KEYPAD_KEYS.map((key) => {
            if (key === 'bio') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  aria-label="Unlock with fingerprint"
                  className={`h-16 rounded-full inline-flex items-center justify-center transition-colors ${
                    scanningBio
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-primary hover:bg-surface-container-high'
                  }`}
                >
                  <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                    fingerprint
                  </span>
                </button>
              );
            }
            if (key === 'del') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  aria-label="Delete digit"
                  className="h-16 rounded-full bg-surface-container-low text-on-surface inline-flex items-center justify-center hover:bg-surface-container-high transition-colors"
                >
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    backspace
                  </span>
                </button>
              );
            }
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleKey(key)}
                className="h-16 rounded-full bg-surface-container-lowest text-on-surface font-display text-headline-lg font-semibold tabular-nums hover:bg-surface-container-high active:scale-95 transition-all"
              >
                {key}
              </button>
            );
          })}
        </div>
      </main>

      <footer className="text-center">
        <button
          type="button"
          onClick={triggerBiometricUnlock}
          className="font-label text-label-md font-medium text-primary hover:underline py-2 px-4"
        >
          Use fingerprint unlock
        </button>
      </footer>
    </div>
  );
}
