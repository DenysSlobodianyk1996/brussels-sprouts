/** Plays whole Brussels Sprouts games with the Computer's legal Moves, for engine and app tests. */

import { BrusselsBoard, play, winner } from '../app/engine/brussels';
import { brusselsComputerMove } from '../app/engine/brussels-computer';
import { Random } from '../app/engine/routing';

export { seededRandom } from '../app/engine/computer';

/** Plays legal Moves until the game is over; returns every position, first to last. */
export function playOut(start: BrusselsBoard, random: Random): BrusselsBoard[] {
  const positions = [start];
  let board = start;
  while (winner(board) === null) {
    board = randomMove(board, random);
    positions.push(board);
  }
  return positions;
}

/** Plays one legal Move the Computer picks with `random`. */
export function randomMove(board: BrusselsBoard, random: Random): BrusselsBoard {
  return play(board, brusselsComputerMove(board, random));
}
