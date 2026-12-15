/**
 * What the app and the Computer's Web Worker say to each other. Pure types, no Angular, so both
 * sides can share them.
 */

import type { Difficulty } from '../engine/computer';
import type { Move, Position } from '../engine/rules';

/** A position to answer: the Computer is the player to move on `board`. */
export interface ComputerRequest {
  readonly id: number;
  readonly board: Position;
  /** The Game being played (the New game setting's values; the worker has no Angular). */
  readonly game: 'sprouts' | 'brussels';
  readonly difficulty: Difficulty | null;
}

/** The Computer's Move for the request with the same id, or why it has none. */
export type ComputerReply =
  { readonly id: number; readonly move: Move } | { readonly id: number; readonly error: string };
