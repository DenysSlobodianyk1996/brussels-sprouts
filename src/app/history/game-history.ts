import { Injectable, computed, signal } from '@angular/core';

import { BoardSnapshot, isBoardSnapshot } from '../engine/board-snapshot';
import {
  CHALKS,
  Chalk,
  DIFFICULTIES,
  Difficulty,
  GAMES,
  Game,
  STARTING_LIMITS,
} from '../settings/new-game-settings';

/** How many finished games History keeps (GLOSSARY: History). */
export const HISTORY_LIMIT = 20;

/** How many of them the New game sheet's Recent games accordion shows. */
export const RECENT_LIMIT = 3;

/** The localStorage key holding the JSON array of `HistoryEntry`. */
export const HISTORY_KEY = 'history';

/**
 * One side of a finished game. Player 1 is always a person; player 2 is a person (a Friend) or the
 * Computer, which has a Difficulty in Sprouts and none in Brussels Sprouts.
 * `name` is what the player typed, '' when they left it empty (shown as "You" or "Player n").
 *
 * A Brussels Sprouts Computer's `difficulty` is `null` (as in the game in progress record, whose
 * `player2.computer` is null there) or left out; both read the same. A Sprouts Computer must have one.
 */
export type HistoryPlayer =
  | { readonly kind: 'person'; readonly name: string; readonly chalk: Chalk }
  | { readonly kind: 'computer'; readonly difficulty?: Difficulty | null };

/**
 * One finished game, as the Game feature writes it into History. Only finished games are written;
 * an unfinished (left) game never is.
 *
 * - `players`: [player 1, player 2]; `startedBy` and `winner` are indexes into it (0 or 1).
 * - `game`: Sprouts or Brussels Sprouts; `starting`: its starting dots or crosses (n).
 * - `moves`: how many Moves were played.
 * - `finishedAt`: when the last Move was made, an ISO 8601 timestamp.
 * - `board`: the final board, in the engine's serialisable form.
 */
export interface HistoryEntry {
  readonly players: readonly [HistoryPlayer, HistoryPlayer];
  readonly game: Game;
  readonly starting: number;
  readonly moves: number;
  readonly startedBy: 0 | 1;
  readonly winner: 0 | 1;
  readonly finishedAt: string;
  readonly board: BoardSnapshot;
}

/**
 * History: the last 20 finished games, newest first. Unreadable stored history counts as empty,
 * and any malformed entry is left out, so the app always opens. A finished game is added with `add`.
 */
@Injectable({ providedIn: 'root' })
export class GameHistory {
  private readonly _entries = signal<readonly HistoryEntry[]>(readHistory());

  /** Up to 20 finished games, newest first. */
  readonly entries = this._entries.asReadonly();

  /** The newest 3, for the New game sheet. */
  readonly recent = computed(() => this._entries().slice(0, RECENT_LIMIT));

  /** Records a finished game as the newest, keeping the newest 20. */
  add(entry: HistoryEntry): void {
    this._entries.update((entries) => [entry, ...entries].slice(0, HISTORY_LIMIT));
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(this._entries()));
    } catch {
      // Storage unavailable: the game stays in History for this visit only.
    }
  }
}

function readHistory(): readonly HistoryEntry[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed
    .filter(isHistoryEntry)
    .sort((a, b) => Date.parse(b.finishedAt) - Date.parse(a.finishedAt))
    .slice(0, HISTORY_LIMIT);
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const entry = value as Record<string, unknown>;
  const game = entry['game'] as Game;
  const players = entry['players'];
  return (
    GAMES.includes(game) &&
    Array.isArray(players) &&
    players.length === 2 &&
    isPerson(players[0]) &&
    (isPerson(players[1]) || isComputer(players[1], game)) &&
    isWhole(entry['starting']) &&
    (entry['starting'] as number) >= STARTING_LIMITS[game].min &&
    (entry['starting'] as number) <= STARTING_LIMITS[game].max &&
    isWhole(entry['moves']) &&
    (entry['startedBy'] === 0 || entry['startedBy'] === 1) &&
    (entry['winner'] === 0 || entry['winner'] === 1) &&
    typeof entry['finishedAt'] === 'string' &&
    !Number.isNaN(Date.parse(entry['finishedAt'])) &&
    isBoardSnapshot(entry['board'])
  );
}

function isPerson(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const player = value as Record<string, unknown>;
  return (
    player['kind'] === 'person' &&
    typeof player['name'] === 'string' &&
    CHALKS.includes(player['chalk'] as Chalk)
  );
}

function isComputer(value: unknown, game: Game): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const player = value as Record<string, unknown>;
  const difficulty = player['difficulty'];
  return (
    player['kind'] === 'computer' &&
    (game === 'sprouts'
      ? DIFFICULTIES.includes(difficulty as Difficulty)
      : difficulty === undefined || difficulty === null)
  );
}

function isWhole(value: unknown): boolean {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}
