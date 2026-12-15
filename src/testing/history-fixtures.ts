import { HISTORY_KEY, HistoryEntry } from '../app/history/game-history';

/**
 * A finished Sprouts game of Olena against a Computer at normal, which Olena started and won: 2 starting
 * dots, 2 moves. Override any part.
 */
export function finishedGame(overrides: Partial<HistoryEntry> = {}): HistoryEntry {
  return {
    players: [
      { kind: 'person', name: 'Olena', chalk: 'lime' },
      { kind: 'computer', difficulty: 'normal' },
    ],
    game: 'sprouts',
    starting: 2,
    moves: 2,
    startedBy: 0,
    winner: 0,
    finishedAt: '2026-12-01T14:20:00.000Z',
    board: {
      width: 100,
      height: 100,
      marks: [
        { x: 30, y: 50 },
        { x: 70, y: 50 },
        { x: 50, y: 30 },
        { x: 50, y: 70 },
      ],
      curves: [
        {
          player: 0,
          points: [
            [30, 50],
            [50, 30],
            [70, 50],
          ],
        },
        {
          player: 1,
          points: [
            [30, 50],
            [50, 70],
            [70, 50],
          ],
        },
      ],
    },
    ...overrides,
  };
}

/** Two Friends, Olena (lime) and Taras (pink), in a game finished at `finishedAt`. */
export function friendsGame(
  finishedAt: string,
  overrides: Partial<HistoryEntry> = {},
): HistoryEntry {
  return finishedGame({
    players: [
      { kind: 'person', name: 'Olena', chalk: 'lime' },
      { kind: 'person', name: 'Taras', chalk: 'pink' },
    ],
    finishedAt,
    ...overrides,
  });
}

/** Stores History as the Game feature will, before the app boots. Accepts anything, to test bad data. */
export function seedHistory(entries: unknown): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}
