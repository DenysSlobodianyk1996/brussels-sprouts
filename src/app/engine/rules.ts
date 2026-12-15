/**
 * What both Games share (docs/brussels-sprouts/rules.md, C1–C5): the board, players, Curves and
 * Moves, and the small interface each Game's engine offers the app. Pure TypeScript, no Angular
 * (ADR-0003).
 */

import { BoardSnapshot } from './board-snapshot';
import { Point } from './geometry';

/** The board is a BOARD_SIZE x BOARD_SIZE square of board units, whatever the screen. */
export const BOARD_SIZE = 100;

/** How far from an end a finger may press or lift and still be on it, in board units. */
export const SNAP_RADIUS = 7;

export type { Point } from './geometry';
export type PlayerIndex = 0 | 1;

export interface Curve {
  readonly player: PlayerIndex;
  readonly points: readonly Point[];
}

/**
 * A Move as drawn: the end it starts from (a Dot in Sprouts, a Free end in Brussels Sprouts), the
 * end it finishes on (null while it is still being drawn), and the pointer's path in board units.
 * The path may start and end anywhere near the two ends: the engine joins it to them.
 */
export interface Move {
  readonly from: number;
  readonly to: number | null;
  readonly path: readonly Point[];
}

/** Why a Move is illegal; the UI translates it. */
export type Refusal =
  // Sprouts
  | 'full'
  | 'loopNeedsTwoLives'
  | 'differentRegions'
  | 'crossesDot'
  // Brussels Sprouts
  | 'notFree'
  | 'endsApart'
  | 'crossesCross'
  // both
  | 'crossesCurve'
  | 'crossesItself';

/** What every position has, whatever the Game. */
export interface Position {
  readonly curves: readonly Curve[];
  /** Moves played so far. */
  readonly moves: number;
  /** Who moved first (C1, the coin toss). */
  readonly firstPlayer: PlayerIndex;
  /** Whose Move it is. */
  readonly turn: PlayerIndex;
}

/**
 * One Game's engine. Ends are numbered: Dots in Sprouts, Arm tips in Brussels Sprouts. Positions are
 * immutable; `play` returns the next one.
 */
export interface Rules<B extends Position = Position> {
  /** The board before the first Move: n starting marks, `firstPlayer` to move. */
  start(n: number, firstPlayer: PlayerIndex): B;
  /** The ends a Move may start from. */
  starts(board: B): number[];
  /** The ends a Move starting at `from` may finish on. */
  targets(board: B, from: number): number[];
  /** Where an end sits on the board. */
  endAt(board: B, end: number): Point;
  /**
   * The end a finger is on, within SNAP_RADIUS, or null: where a Move starts (`from` null), or where
   * a Move from `from` finishes.
   */
  endNear(board: B, point: Point, from: number | null): number | null;
  /** Why a Move is illegal, or null; a Move still being drawn is checked as far as it goes. */
  refusal(board: B, move: Move): Refusal | null;
  /** Plays a legal Move: draws the Curve and its new mark, and passes the turn. */
  play(board: B, move: Move): B;
  /** C5: the winner once the player to move has no legal Move, else null. */
  winner(board: B): PlayerIndex | null;
  /** How many Moves are left when the Game fixes its length (Brussels Sprouts, B4), else null. */
  movesLeft(board: B): number | null;
  /** The board in the form History stores. */
  snapshot(board: B): BoardSnapshot;
  /** The board as plain JSON, to save a game in progress. */
  save(board: B): unknown;
  /** The board a saved form describes, or null when it can't be read. */
  read(saved: unknown): B | null;
}

/** The other player. */
export function other(player: PlayerIndex): PlayerIndex {
  return player === 0 ? 1 : 0;
}
