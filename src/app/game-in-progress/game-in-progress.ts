import { Injectable, signal } from '@angular/core';

import {
  CHALKS,
  Chalk,
  DIFFICULTIES,
  Difficulty,
  GAMES,
  Game,
} from '../settings/new-game-settings';

/** localStorage key of the saved game in progress. */
export const GAME_IN_PROGRESS_KEY = 'gameInProgress';

export interface PlayingPerson {
  /** '' when the player left their name empty. */
  name: string;
  chalk: Chalk;
}

/** Player 2 when the Opponent is the Computer; Brussels Sprouts has no Difficulty (null). */
export interface PlayingComputer {
  computer: Difficulty | null;
}

/**
 * An unfinished game, saved so the player can Resume it. The Game feature writes it on every move;
 * the shell only reads and clears it.
 */
export interface GameInProgressRecord {
  game: Game;
  player1: PlayingPerson;
  player2: PlayingPerson | PlayingComputer;
  /** Starting dots (Sprouts) or starting crosses (Brussels Sprouts). */
  starting: number;
  /** Moves played so far. */
  moves: number;
  /** The board in the engine's serialisable form; opaque to the shell. */
  board: unknown;
}

/** The saved game in progress, if any. A missing or unreadable record counts as none. */
@Injectable({ providedIn: 'root' })
export class GameInProgress {
  private readonly _record = signal(readRecord());

  readonly record = this._record.asReadonly();

  clear(): void {
    this._record.set(null);
    try {
      localStorage.removeItem(GAME_IN_PROGRESS_KEY);
    } catch {
      // Storage unavailable: nothing was saved either.
    }
  }
}

function readRecord(): GameInProgressRecord | null {
  try {
    const raw = localStorage.getItem(GAME_IN_PROGRESS_KEY);
    const value: unknown = raw === null ? null : JSON.parse(raw);
    return isRecord(value) ? value : null;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is GameInProgressRecord {
  if (!isObject(value)) {
    return false;
  }
  return (
    GAMES.includes(value['game'] as Game) &&
    isPerson(value['player1']) &&
    (isPerson(value['player2']) || isComputer(value['player2'])) &&
    isCount(value['starting'], 1) &&
    isCount(value['moves'], 0)
  );
}

function isPerson(value: unknown): value is PlayingPerson {
  return (
    isObject(value) && typeof value['name'] === 'string' && CHALKS.includes(value['chalk'] as Chalk)
  );
}

function isComputer(value: unknown): value is PlayingComputer {
  return (
    isObject(value) &&
    'computer' in value &&
    (value['computer'] === null || DIFFICULTIES.includes(value['computer'] as Difficulty))
  );
}

function isCount(value: unknown, min: number): boolean {
  return Number.isInteger(value) && (value as number) >= min;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
