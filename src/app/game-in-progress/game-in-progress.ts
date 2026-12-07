import { Injectable, signal } from '@angular/core';

import {
  CHALKS,
  Chalk,
  DIFFICULTIES,
  Difficulty,
  GAMES,
  Game,
  STARTING_LIMITS,
} from '../settings/new-game-settings';

/** localStorage key of the saved game in progress. */
export const GAME_IN_PROGRESS_KEY = 'gameInProgress';

export interface PlayingPerson {
  /** '' when the player left their name empty. */
  name: string;
  chalk: Chalk;
}

/**
 * Player 2 when the Opponent is the Computer: a Difficulty in Sprouts, null in Brussels Sprouts
 * (which has none). A record breaking this pairing is unreadable and counts as none.
 */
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
  /** Starting dots (Sprouts) or starting crosses (Brussels Sprouts), within STARTING_LIMITS[game]. */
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
  const game = value['game'] as Game;
  if (!GAMES.includes(game)) {
    return false;
  }
  const { min, max } = STARTING_LIMITS[game];
  return (
    isPerson(value['player1']) &&
    (isPerson(value['player2']) || isComputer(value['player2'], game)) &&
    isCount(value['starting'], min) &&
    (value['starting'] as number) <= max &&
    isCount(value['moves'], 0)
  );
}

function isPerson(value: unknown): value is PlayingPerson {
  return (
    isObject(value) && typeof value['name'] === 'string' && CHALKS.includes(value['chalk'] as Chalk)
  );
}

/** The Computer has a Difficulty in Sprouts and none (null) in Brussels Sprouts. */
function isComputer(value: unknown, game: Game): value is PlayingComputer {
  if (!isObject(value) || !('computer' in value)) {
    return false;
  }
  const difficulty = value['computer'];
  return game === 'sprouts' ? DIFFICULTIES.includes(difficulty as Difficulty) : difficulty === null;
}

function isCount(value: unknown, min: number): boolean {
  return Number.isInteger(value) && (value as number) >= min;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
