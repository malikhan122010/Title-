import { useCallback, useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../types/vault';
import { PWAInstallButton } from './PWAInstallButton';

interface TileShiftGameProps {
  theme: ThemeMode;
  onUnlockSecretSpace: () => void;
  onToggleTheme: () => void;
}

type Direction = 'up' | 'down' | 'left' | 'right';
type Board = number[][];
type GameStatus = 'PLAYING' | 'WON' | 'GAME_OVER';

const GRID_SIZE = 4;
const BEST_SCORE_KEY = 'tile-shift-best-score-v1';
const SOUND_KEY = 'tile-shift-sound-v1';
const TAP_THRESHOLD = 5;
const TAP_RESET_MS = 2200;

function createEmptyBoard(): Board {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
}

function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

function spawnRandomTile(board: Board): { board: Board; spawnedKey: string | null } {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return { board, spawnedKey: null };

  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = cloneBoard(board);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return { board: next, spawnedKey: `${r}-${c}` };
}

function createInitialBoard(): { board: Board; spawnedKey: string | null } {
  const first = spawnRandomTile(createEmptyBoard());
  return spawnRandomTile(first.board);
}

function slideAndMergeLine(line: number[]): {
  line: number[];
  scoreGained: number;
  mergedIndices: number[];
} {
  const nonZero = line.filter((n) => n !== 0);
  const result: number[] = [];
  const mergedIndices: number[] = [];
  let scoreGained = 0;

  let i = 0;
  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      mergedIndices.push(result.length);
      result.push(merged);
      scoreGained += merged;
      i += 2;
    } else {
      result.push(nonZero[i]);
      i += 1;
    }
  }

  while (result.length < GRID_SIZE) result.push(0);
  return { line: result, scoreGained, mergedIndices };
}

function moveBoard(
  board: Board,
  dir: Direction
): {
  board: Board;
  moved: boolean;
  scoreGained: number;
  mergedKeys: Set<string>;
} {
  const next = createEmptyBoard();
  const mergedKeys = new Set<string>();
  let totalScore = 0;
  let moved = false;

  for (let i = 0; i < GRID_SIZE; i++) {
    let rawLine: number[];
    if (dir === 'left') {
      rawLine = board[i];
    } else if (dir === 'right') {
      rawLine = [...board[i]].reverse();
    } else if (dir === 'up') {
      rawLine = [board[0][i], board[1][i], board[2][i], board[3][i]];
    } else {
      rawLine = [board[3][i], board[2][i], board[1][i], board[0][i]];
    }

    const { line: merged, scoreGained, mergedIndices } = slideAndMergeLine(rawLine);
    totalScore += scoreGained;

    for (let j = 0; j < GRID_SIZE; j++) {
      if (merged[j] !== rawLine[j]) moved = true;
    }

    if (dir === 'left') {
      next[i] = merged;
      mergedIndices.forEach((col) => mergedKeys.add(`${i}-${col}`));
    } else if (dir === 'right') {
      const reversed = [...merged].reverse();
      next[i] = reversed;
      mergedIndices.forEach((idx) => mergedKeys.add(`${i}-${GRID_SIZE - 1 - idx}`));
    } else if (dir === 'up') {
      for (let r = 0; r < GRID_SIZE; r++) next[r][i] = merged[r];
      mergedIndices.forEach((row) => mergedKeys.add(`${row}-${i}`));
    } else {
      for (let r = 0; r < GRID_SIZE; r++) next[GRID_SIZE - 1 - r][i] = merged[r];
      mergedIndices.forEach((idx) => mergedKeys.add(`${GRID_SIZE - 1 - idx}-${i}`));
    }
  }

  return { board: next, moved, scoreGained: totalScore, mergedKeys };
}

function canMove(board: Board): boolean {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const v = board[r][c];
      if (v === 0) return true;
      if (c + 1 < GRID_SIZE && board[r][c + 1] === v) return true;
      if (r + 1 < GRID_SIZE && board[r + 1][c] === v) return true;
    }
  }
  return false;
}

function hasValue(board: Board, target: number): boolean {
  return board.some((row) => row.some((v) => v >= target));
}

function getTileClasses(value: number): string {
  if (value === 0) return 'bg-surface-container text-transparent';
  if (value === 2) return 'bg-surface-container-low text-on-surface';
  if (value === 4) return 'bg-surface-container-high text-on-surface';
  if (value === 8) return 'bg-primary text-on-primary';
  if (value === 16) return 'bg-primary-container text-on-primary-container';
  if (value === 32) return 'bg-secondary text-on-secondary';
  if (value === 64) return 'bg-secondary-container text-on-secondary-container';
  if (value === 128) return 'bg-tertiary text-on-tertiary';
  if (value === 256) return 'bg-tertiary-container text-on-tertiary-container';
  if (value === 512) return 'bg-primary text-on-primary ring-2 ring-secondary/50';
  if (value === 1024) return 'bg-secondary text-on-secondary ring-2 ring-tertiary/60';
  return 'bg-tertiary text-on-tertiary ring-2 ring-primary/60';
}

function getTileFontClass(value: number): string {
  if (value >= 1024) return 'text-headline-md';
  if (value >= 128) return 'text-headline-lg';
  return 'text-display-lg-mobile';
}

function playTone(freq: number, durationMs: number, volume = 0.045) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, durationMs + 60);
  } catch {
    // Audio unavailable in restricted environments
  }
}

export function TileShiftGame({
  theme,
  onUnlockSecretSpace,
  onToggleTheme,
}: TileShiftGameProps) {
  const [board, setBoard] = useState<Board>(() => createInitialBoard().board);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Math.max(0, Number(saved) || 0) : 0;
    } catch {
      return 0;
    }
  });
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(SOUND_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [status, setStatus] = useState<GameStatus>('PLAYING');
  const [keepPlayingAfterWin, setKeepPlayingAfterWin] = useState(false);
  const [previousState, setPreviousState] = useState<{ board: Board; score: number } | null>(null);
  const [spawnedKey, setSpawnedKey] = useState<string | null>(null);
  const [mergedKeys, setMergedKeys] = useState<Set<string>>(() => new Set());

  // Secret 5-tap trigger on game name
  const [tapCount, setTapCount] = useState(0);
  const tapResetRef = useRef<number | null>(null);

  // Touch/pointer swipe tracking
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
    } catch {
      // ignore
    }
  }, [bestScore]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_KEY, String(soundOn));
    } catch {
      // ignore
    }
  }, [soundOn]);

  useEffect(() => {
    return () => {
      if (tapResetRef.current !== null) window.clearTimeout(tapResetRef.current);
    };
  }, []);

  function handleTitleTap() {
    if (tapResetRef.current !== null) {
      window.clearTimeout(tapResetRef.current);
    }

    const nextCount = tapCount + 1;
    if (nextCount >= TAP_THRESHOLD) {
      setTapCount(0);
      tapResetRef.current = null;
      onUnlockSecretSpace();
      return;
    }

    setTapCount(nextCount);
    tapResetRef.current = window.setTimeout(() => {
      setTapCount(0);
      tapResetRef.current = null;
    }, TAP_RESET_MS);
  }

  const handleRestart = useCallback(() => {
    const fresh = createInitialBoard();
    setBoard(fresh.board);
    setSpawnedKey(fresh.spawnedKey);
    setMergedKeys(new Set());
    setScore(0);
    setPreviousState(null);
    setStatus('PLAYING');
    setKeepPlayingAfterWin(false);
  }, []);

  const handleUndo = useCallback(() => {
    if (!previousState) return;
    setBoard(previousState.board);
    setScore(previousState.score);
    setPreviousState(null);
    setStatus('PLAYING');
    setMergedKeys(new Set());
    setSpawnedKey(null);
  }, [previousState]);

  const applyMove = useCallback(
    (dir: Direction) => {
      if (status === 'GAME_OVER' || (status === 'WON' && !keepPlayingAfterWin)) return;

      const result = moveBoard(board, dir);
      if (!result.moved) return;

      setPreviousState({ board: cloneBoard(board), score });
      const withSpawn = spawnRandomTile(result.board);
      const nextScore = score + result.scoreGained;

      setBoard(withSpawn.board);
      setSpawnedKey(withSpawn.spawnedKey);
      setMergedKeys(result.mergedKeys);
      setScore(nextScore);
      if (nextScore > bestScore) setBestScore(nextScore);

      if (soundOn) {
        if (result.scoreGained > 0) {
          playTone(360 + Math.min(420, result.scoreGained * 2), 95, 0.05);
        } else {
          playTone(210, 45, 0.025);
        }
      }

      if (!keepPlayingAfterWin && hasValue(withSpawn.board, 2048)) {
        setStatus('WON');
      } else if (!canMove(withSpawn.board)) {
        setStatus('GAME_OVER');
      }
    },
    [board, score, bestScore, status, keepPlayingAfterWin, soundOn]
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const keyMap: Record<string, Direction> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        w: 'up',
        W: 'up',
        s: 'down',
        S: 'down',
        a: 'left',
        A: 'left',
        d: 'right',
        D: 'right',
      };
      const dir = keyMap[e.key];
      if (!dir) return;
      e.preventDefault();
      applyMove(dir);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyMove]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const threshold = 24;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      applyMove(dx > 0 ? 'right' : 'left');
    } else {
      applyMove(dy > 0 ? 'down' : 'up');
    }
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-between animate-surface-enter safe-area-shell">
      <div className="w-full max-w-[430px] lg:max-w-lg mx-auto px-page-margin pb-gutter-xl flex-1 flex flex-col justify-between gap-gutter-lg">
        {/* Top Bar */}
        <div className="flex flex-col gap-gutter-lg">
          <header className="pt-gutter-xl pb-gutter-xs flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-1 items-start">
              <h1 className="font-display text-display-lg-mobile sm:text-display-lg font-semibold text-on-surface text-balance">
                <button
                  type="button"
                  onClick={handleTitleTap}
                  className="text-left select-none focus-visible:outline-2 focus-visible:outline-primary rounded-sm active:opacity-80 transition-opacity cursor-default"
                >
                  Tile Shift
                </button>
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Slide and merge matching numbers to reach 2048.
              </p>
            </div>

            <div className="flex items-center gap-gutter-xs shrink-0 pt-1">
              <button
                type="button"
                onClick={() => setSoundOn((s) => !s)}
                aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
                className="w-10 h-10 rounded-full bg-surface-container-low text-on-surface inline-flex items-center justify-center hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {soundOn ? 'volume_up' : 'volume_off'}
                </span>
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                className="w-10 h-10 rounded-full bg-surface-container-low text-on-surface inline-flex items-center justify-center hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {theme === 'dark' ? 'light_mode' : 'dark_mode'}
                </span>
              </button>
            </div>
          </header>

          {/* Score HUD & Actions */}
          <div className="grid grid-cols-2 gap-gutter-md">
            <div className="rounded-xl bg-surface-container-lowest p-gutter-md flex flex-col gap-0.5 shadow-sm shadow-black/5 dark:shadow-none">
              <span className="font-label text-label-sm font-medium text-on-surface-variant">
                Score
              </span>
              <span className="font-mono text-headline-lg font-medium text-on-surface tabular-nums">
                {score}
              </span>
            </div>
            <div className="rounded-xl bg-surface-container-lowest p-gutter-md flex flex-col gap-0.5 shadow-sm shadow-black/5 dark:shadow-none">
              <span className="font-label text-label-sm font-medium text-on-surface-variant">
                Best
              </span>
              <span className="font-mono text-headline-lg font-medium text-primary tabular-nums">
                {bestScore}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleRestart}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary py-2.5 px-4 font-label text-label-lg font-semibold hover:bg-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                refresh
              </span>
              <span>New game</span>
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={!previousState}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-container-low text-on-surface py-2.5 px-4 font-label text-label-lg font-semibold hover:bg-surface-container-high transition-colors disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                undo
              </span>
              <span>Undo</span>
            </button>
            <PWAInstallButton />
          </div>

          {/* 4x4 Puzzle Board */}
          <div className="relative">
            <div
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                swipeStartRef.current = null;
              }}
              className="w-full aspect-square rounded-xl bg-surface-container-lowest p-3 grid grid-cols-4 grid-rows-4 gap-2.5 touch-none select-none shadow-sm shadow-black/5 dark:shadow-none"
              role="application"
              aria-label="Tile Shift 4 by 4 puzzle board"
            >
              {board.map((row, r) =>
                row.map((val, c) => {
                  const key = `${r}-${c}`;
                  const isNew = spawnedKey === key;
                  const isMerged = mergedKeys.has(key);
                  return (
                    <div
                      key={key}
                      className={`rounded-md flex items-center justify-center font-display font-semibold tabular-nums transition-transform duration-150 ease-out ${getTileClasses(
                        val
                      )} ${getTileFontClass(val)} ${
                        isMerged ? 'scale-105' : isNew ? 'scale-95' : 'scale-100'
                      }`}
                    >
                      {val > 0 ? val : ''}
                    </div>
                  );
                })
              )}
            </div>

            {/* Win / Game Over Overlay */}
            {(status === 'GAME_OVER' || (status === 'WON' && !keepPlayingAfterWin)) && (
              <div className="absolute inset-0 rounded-xl bg-surface/85 backdrop-blur-sm flex flex-col items-center justify-center text-center gap-gutter-md p-6 animate-surface-enter">
                <span className="material-symbols-outlined text-display-lg text-primary" aria-hidden="true">
                  {status === 'WON' ? 'trophy' : 'sports_esports'}
                </span>
                <div>
                  <h2 className="font-display text-headline-lg font-semibold text-on-surface">
                    {status === 'WON' ? 'You reached 2048' : 'No moves left'}
                  </h2>
                  <p className="font-mono text-mono-md text-on-surface-variant mt-1 tabular-nums">
                    Final score: {score}
                  </p>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  {status === 'WON' && (
                    <button
                      type="button"
                      onClick={() => {
                        setKeepPlayingAfterWin(true);
                        setStatus('PLAYING');
                      }}
                      className="rounded-full bg-surface-container-low text-on-surface px-5 py-2.5 font-label text-label-lg font-semibold hover:bg-surface-container-high transition-colors"
                    >
                      Keep playing
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg font-semibold hover:bg-primary-container transition-colors"
                  >
                    Play again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Touch Direction Controls & Hint */}
        <footer className="flex flex-col items-center gap-gutter-sm">
          <div className="grid grid-cols-3 gap-2 w-44 sm:hidden">
            <div />
            <button
              type="button"
              onClick={() => applyMove('up')}
              aria-label="Move up"
              className="h-12 rounded-full bg-surface-container-low text-on-surface inline-flex items-center justify-center active:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                keyboard_arrow_up
              </span>
            </button>
            <div />
            <button
              type="button"
              onClick={() => applyMove('left')}
              aria-label="Move left"
              className="h-12 rounded-full bg-surface-container-low text-on-surface inline-flex items-center justify-center active:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                keyboard_arrow_left
              </span>
            </button>
            <button
              type="button"
              onClick={() => applyMove('down')}
              aria-label="Move down"
              className="h-12 rounded-full bg-surface-container-low text-on-surface inline-flex items-center justify-center active:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                keyboard_arrow_down
              </span>
            </button>
            <button
              type="button"
              onClick={() => applyMove('right')}
              aria-label="Move right"
              className="h-12 rounded-full bg-surface-container-low text-on-surface inline-flex items-center justify-center active:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                keyboard_arrow_right
              </span>
            </button>
          </div>
          <p className="font-label text-label-sm text-on-surface-variant text-center">
            Swipe board or use arrow keys / WASD to play.
          </p>
        </footer>
      </div>
    </div>
  );
}
