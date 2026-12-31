import { useEffect, useState } from 'react';
import type { EncryptedNote, PrivateAppItem } from '../types/vault';
import { ACCENT_BADGE_CLASSES } from './accentStyles';

interface AppDetailModalProps {
  app: PrivateAppItem | null;
  notes: EncryptedNote[];
  onClose: () => void;
  onUpdateApp: (updated: PrivateAppItem) => void;
  onRemoveApp: (appId: string) => void;
  onAddNote: (title: string, body: string) => void;
  onDeleteNote: (noteId: string) => void;
}

const SAMPLE_TOTP_ACCOUNTS = [
  { id: 'gh', issuer: 'Proton Mail', account: 'm.ali.khan', seed: 482913 },
  { id: 'dev', issuer: 'GitHub', account: 's21u-dev', seed: 731542 },
  { id: 'cloud', issuer: 'Cloud Vault', account: 'knox-backup', seed: 915208 },
];

function computeTotpCode(seed: number, step: number): string {
  const mixed = Math.abs((seed * 2654435761 + step * 1597334677) % 1000000);
  return String(mixed).padStart(6, '0').replace(/(\d{3})(\d{3})/, '$1 $2');
}

export function AppDetailModal({
  app,
  notes,
  onClose,
  onUpdateApp,
  onRemoveApp,
  onAddNote,
  onDeleteNote,
}: AppDetailModalProps) {
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sessionCleared, setSessionCleared] = useState(false);
  const [tick, setTick] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    setConfirmRemove(false);
    setSessionCleared(false);
  }, [app?.id]);

  useEffect(() => {
    if (!app || app.previewType !== 'auth') return;
    const timer = window.setInterval(() => {
      setTick(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [app]);

  if (!app) return null;

  const totpStep = Math.floor(tick / 30);
  const secondsLeft = 30 - (tick % 30);

  function handleSaveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteTitle.trim() && !noteBody.trim()) return;
    onAddNote(noteTitle.trim() || 'Untitled note', noteBody.trim());
    setNoteTitle('');
    setNoteBody('');
  }

  function handleCopyCode(id: string, code: string) {
    const plain = code.replace(/\s+/g, '');
    navigator.clipboard?.writeText(plain).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-xl sm:rounded-xl bg-surface-container-low text-on-surface flex flex-col max-h-[88vh] overflow-hidden animate-sheet-enter shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-outline-variant" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="px-gutter-lg pt-gutter-md sm:pt-gutter-lg pb-gutter-md flex items-start justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <span
              className={`w-14 h-14 rounded-md inline-flex items-center justify-center shrink-0 ${ACCENT_BADGE_CLASSES[app.accent]}`}
            >
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                {app.icon}
              </span>
            </span>
            <div className="min-w-0">
              <h2
                id="app-detail-title"
                className="font-display text-headline-md font-semibold text-on-surface truncate"
              >
                {app.name}
              </h2>
              <p className="font-mono text-label-md text-on-surface-variant truncate tabular-nums">
                v{app.version} · {app.sizeMB} MB · {app.category}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close app details"
            className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="px-gutter-lg pb-gutter-xl overflow-y-auto flex-1 flex flex-col gap-gutter-lg">
          <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
            {app.description}
          </p>

          {/* Interactive mini-app workspace */}
          {app.previewType === 'notes' && (
            <section className="rounded-xl bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
              <h3 className="font-title text-title-md font-semibold text-on-surface">
                Encrypted notes
              </h3>
              <form onSubmit={handleSaveNote} className="flex flex-col gap-gutter-sm">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title"
                  className="rounded-DEFAULT bg-surface-container-low px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-2 focus:outline-primary"
                />
                <textarea
                  rows={2}
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Write an offline encrypted note..."
                  className="rounded-DEFAULT bg-surface-container-low px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-2 focus:outline-primary resize-none"
                />
                <button
                  type="submit"
                  className="self-end rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-md font-semibold hover:bg-primary-container transition-colors"
                >
                  Save note
                </button>
              </form>

              <div className="flex flex-col gap-gutter-sm">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-DEFAULT bg-surface-container-low p-3.5 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-label-lg font-semibold text-on-surface truncate">
                        {note.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label={`Delete ${note.title}`}
                        className="text-on-surface-variant hover:text-error p-1 transition-colors"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant whitespace-pre-line">
                      {note.body}
                    </p>
                    <span className="font-mono text-label-sm text-on-surface-variant/80 mt-1 tabular-nums">
                      Updated {note.updatedAt}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {app.previewType === 'auth' && (
            <section className="rounded-xl bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-title text-title-md font-semibold text-on-surface">
                  Authenticator codes
                </h3>
                <span className="font-mono text-label-md text-primary tabular-nums">
                  {secondsLeft}s
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-surface-container overflow-hidden">
                <div
                  className="h-1 bg-secondary transition-[width] duration-1000 linear"
                  style={{ width: `${(secondsLeft / 30) * 100}%` }}
                />
              </div>
              <div className="flex flex-col gap-gutter-sm">
                {SAMPLE_TOTP_ACCOUNTS.map((acct) => {
                  const code = computeTotpCode(acct.seed, totpStep);
                  const isCopied = copiedId === acct.id;
                  return (
                    <button
                      key={acct.id}
                      type="button"
                      onClick={() => handleCopyCode(acct.id, code)}
                      className="w-full rounded-DEFAULT bg-surface-container-low px-4 py-3 flex items-center justify-between hover:bg-surface-container transition-colors text-left"
                    >
                      <div>
                        <div className="font-title text-label-lg font-semibold text-on-surface">
                          {acct.issuer}
                        </div>
                        <div className="font-label text-label-sm text-on-surface-variant">
                          {acct.account}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-headline-md font-medium text-primary tabular-nums tracking-wide">
                          {isCopied ? 'Copied' : code}
                        </span>
                        <span className="material-symbols-outlined text-title-md text-on-surface-variant" aria-hidden="true">
                          {isCopied ? 'check' : 'content_copy'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {app.previewType === 'browser' && (
            <section className="rounded-xl bg-surface-container-lowest p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div>
                <h3 className="font-title text-title-md font-semibold text-on-surface">
                  Isolated session data
                </h3>
                <p className="font-mono text-label-md text-on-surface-variant tabular-nums mt-0.5">
                  {sessionCleared ? '0 MB cookies · History cleared' : '18.4 MB cached · 3 private tabs'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSessionCleared(true)}
                disabled={sessionCleared}
                className="rounded-full bg-surface-container-high px-4 py-2 font-label text-label-md font-semibold text-on-surface hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-50 shrink-0"
              >
                {sessionCleared ? 'Cleared' : 'Clear data'}
              </button>
            </section>
          )}

          {(app.previewType === 'chat' || app.previewType === 'drive') && (
            <section className="rounded-xl bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md font-semibold text-on-surface">
                Container isolation
              </h3>
              <div className="grid grid-cols-2 gap-gutter-sm pt-1">
                <div className="rounded-DEFAULT bg-surface-container-low p-3">
                  <div className="font-label text-label-sm text-on-surface-variant">Added</div>
                  <div className="font-mono text-mono-md text-on-surface tabular-nums mt-0.5">
                    {app.addedAt}
                  </div>
                </div>
                <div className="rounded-DEFAULT bg-surface-container-low p-3">
                  <div className="font-label text-label-sm text-on-surface-variant">Encryption</div>
                  <div className="font-mono text-mono-md text-on-surface mt-0.5">AES-256 XTS</div>
                </div>
              </div>
            </section>
          )}

          {/* Privacy Toggles */}
          <section className="rounded-xl bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
            <h3 className="font-title text-title-md font-semibold text-on-surface">
              Protection settings
            </h3>

            <button
              type="button"
              role="switch"
              aria-checked={app.notificationsHidden}
              onClick={() =>
                onUpdateApp({ ...app, notificationsHidden: !app.notificationsHidden })
              }
              className="flex items-center justify-between gap-gutter-md text-left py-1"
            >
              <div>
                <div className="font-body text-body-md font-medium text-on-surface">
                  Hide notifications
                </div>
                <div className="font-label text-label-sm text-on-surface-variant">
                  Suppress alerts while Private Space is locked
                </div>
              </div>
              <span
                className={`w-12 h-7 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                  app.notificationsHidden ? 'bg-primary justify-end' : 'bg-surface-container-highest justify-start'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full transition-colors ${
                    app.notificationsHidden ? 'bg-on-primary' : 'bg-outline'
                  }`}
                />
              </span>
            </button>

            <div className="h-px bg-surface-container-high" />

            <button
              type="button"
              role="switch"
              aria-checked={app.biometricRequired}
              onClick={() =>
                onUpdateApp({ ...app, biometricRequired: !app.biometricRequired })
              }
              className="flex items-center justify-between gap-gutter-md text-left py-1"
            >
              <div>
                <div className="font-body text-body-md font-medium text-on-surface">
                  Require biometric on open
                </div>
                <div className="font-label text-label-sm text-on-surface-variant">
                  Ask for fingerprint even when vault is unlocked
                </div>
              </div>
              <span
                className={`w-12 h-7 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                  app.biometricRequired ? 'bg-primary justify-end' : 'bg-surface-container-highest justify-start'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full transition-colors ${
                    app.biometricRequired ? 'bg-on-primary' : 'bg-outline'
                  }`}
                />
              </span>
            </button>
          </section>

          {/* Package info + Remove */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="px-1 font-mono text-label-sm text-on-surface-variant truncate">
              {app.packageName}
            </div>

            {!confirmRemove ? (
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                className="w-full rounded-full bg-surface-container-lowest py-3 px-4 font-label text-label-lg font-semibold text-error hover:bg-error-container hover:text-on-error-container transition-colors"
              >
                Remove from Private Space
              </button>
            ) : (
              <div className="rounded-xl bg-error-container/30 p-3 flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface pl-1">
                  Unhide {app.name}?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(false)}
                    className="rounded-full bg-surface-container-lowest px-3.5 py-1.5 font-label text-label-md font-semibold text-on-surface"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRemoveApp(app.id);
                      onClose();
                    }}
                    className="rounded-full bg-error text-on-error px-3.5 py-1.5 font-label text-label-md font-semibold"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
