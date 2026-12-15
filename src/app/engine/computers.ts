/**
 * Each Game's Computer, by the Game's name, as `RULES` holds each Game's engine. Pure TypeScript,
 * no Angular (ADR-0003), so the Web Worker can use it.
 */

import { BrusselsBoard } from './brussels';
import { brusselsComputerMove } from './brussels-computer';
import { Difficulty, Random, computerMove } from './computer';
import { Move, Position } from './rules';
import { Board } from './sprouts';

/** A legal Move for the player to move; throws only when the game is over. */
export type ChooseMove = (board: Position, difficulty: Difficulty | null, random: Random) => Move;

export const COMPUTERS: Record<'sprouts' | 'brussels', ChooseMove> = {
  sprouts: (board, difficulty, random) => computerMove(board as Board, difficulty, random),
  // Any legal Move: skill can't change the result (A2, B4), so there is no Difficulty.
  brussels: (board, _difficulty, random) => brusselsComputerMove(board as BrusselsBoard, random),
};
