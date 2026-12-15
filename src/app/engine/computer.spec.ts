import { computerMove, seededRandom } from './computer';
import { Board, Move, play, readSprouts, refusal, startSprouts, winner } from './sprouts';
import crowded from '../../testing/crowded-sprouts.json';

/** Plays a whole game with the Computer on both sides, checking every Move it returns. */
function playOut(board: Board, seed: number): Board {
  const random = seededRandom(seed);
  while (winner(board) === null) {
    const move = computerMove(board, 'easy', random);
    expect(refusal(board, move)).toBeNull();
    board = play(board, move);
  }
  return board;
}

describe('The Computer at easy, in Sprouts', () => {
  it('plays only Moves the engine accepts, to the end of the game (A2)', () => {
    for (let n = 1; n <= 4; n++) {
      for (let seed = 1; seed <= 3; seed++) {
        const end = playOut(startSprouts(n, 0), seed * 31 + n);

        // S6: a game of n Dots lasts at least 2n Moves and at most 3n - 1.
        expect(end.moves).toBeGreaterThanOrEqual(2 * n);
        expect(end.moves).toBeLessThanOrEqual(3 * n - 1);
      }
    }
  });

  it('answers a hand-drawn position with a Move the engine accepts', () => {
    // Two Dots joined straight, then over the top: a closed Region and the outside.
    let board = startSprouts(2, 0);
    board = play(board, { from: 0, to: 1, path: [[50, 50]] });
    board = play(board, {
      from: 0,
      to: 1,
      path: [
        [22, 20],
        [78, 20],
      ],
    });

    for (let seed = 1; seed <= 20; seed++) {
      const move = computerMove(board, 'easy', seededRandom(seed));
      expect(refusal(board, move)).toBeNull();
    }
  });

  it('picks different legal Moves for different seeds', () => {
    const board = startSprouts(3, 0);
    const ends = new Set<string>();
    const paths = new Set<string>();

    for (let seed = 1; seed <= 20; seed++) {
      const move: Move = computerMove(board, 'easy', seededRandom(seed));
      ends.add([move.from, move.to].sort().join('-'));
      paths.add(JSON.stringify(move.path));
    }

    // Three Dots allow three loops and three joins.
    expect(ends.size).toBeGreaterThanOrEqual(4);
    expect(paths.size).toBeGreaterThanOrEqual(10);
  });

  it('gives the same Move for the same seed', () => {
    const board = startSprouts(3, 1);

    expect(computerMove(board, 'easy', seededRandom(7))).toEqual(
      computerMove(board, 'easy', seededRandom(7)),
    );
  });
});

describe('The Computer never stalls while a Move is left', () => {
  it('draws a Move next to a Dot squeezed against an older Curve', () => {
    // Seed 35 of six-Dot games between two easy Computers once ended here: the Region model let
    // Dots 6 and 19 meet, but no Curve was routed through the narrow gap between them.
    const board = readSprouts(crowded)!;

    for (const difficulty of ['easy', 'normal'] as const) {
      const move = computerMove(board, difficulty, seededRandom(35));
      expect(refusal(board, move)).toBeNull();
    }
  });

  it('plays to the end the six-Dot games that once stalled', () => {
    for (const seed of [35, 49, 114, 117, 130, 167, 170, 286]) {
      const end = playOut(startSprouts(6, 0), seed);

      expect(winner(end)).not.toBeNull();
    }
  });
});
