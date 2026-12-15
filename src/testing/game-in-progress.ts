import {
  GAME_IN_PROGRESS_KEY,
  GameInProgressRecord,
} from '../app/game-in-progress/game-in-progress';
import { Board, play, saveSprouts, startSprouts } from '../app/engine/sprouts';
import { SavedBrussels, saveBrussels, startBrussels } from '../app/engine/brussels';
import { randomMove, seededRandom } from './brussels-playout';

/** Three starting Dots joined in a triangle, then the middles of two sides joined: four Moves. */
function fourMovesIn(): Board {
  const joined = (board: Board, from: number, to: number): Board => {
    const [a, b] = [board.dots[from], board.dots[to]];
    return play(board, {
      from,
      to,
      path: [
        [a.x, a.y],
        [b.x, b.y],
      ],
    });
  };
  let board = startSprouts(3, 0);
  board = joined(board, 0, 1); // new Dot 3
  board = joined(board, 1, 2); // new Dot 4
  board = joined(board, 2, 0);
  return joined(board, 3, 4);
}

/** A Sprouts game between two friends, four moves in. */
export const OLENA_VS_TARAS: GameInProgressRecord = {
  game: 'sprouts',
  player1: { name: 'Olena', chalk: 'lime' },
  player2: { name: 'Taras', chalk: 'pink' },
  starting: 3,
  moves: 4,
  board: saveSprouts(fourMovesIn()),
};

/** A saved Brussels Sprouts board with `starting` Crosses, `moves` random legal Moves in. */
export function brusselsBoard(starting: number, moves: number): SavedBrussels {
  const random = seededRandom(starting * 100 + moves);
  let board = startBrussels(starting, 0);
  for (let i = 0; i < moves; i++) {
    board = randomMove(board, random);
  }
  return saveBrussels(board);
}

/**
 * Saves a game in progress the way the Game feature will, before the app is booted. The shell
 * itself never creates one.
 */
export function seedGameInProgress(record: GameInProgressRecord = OLENA_VS_TARAS): void {
  localStorage.setItem(GAME_IN_PROGRESS_KEY, JSON.stringify(record));
}

/** Stores raw text where the game in progress lives, e.g. a broken or outdated record. */
export function seedRawGameInProgress(raw: string): void {
  localStorage.setItem(GAME_IN_PROGRESS_KEY, raw);
}
