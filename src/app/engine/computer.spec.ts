import { Thinking, computerMove, seededRandom } from './computer';
import {
  BOARD_SIZE,
  Board,
  Move,
  PlayerIndex,
  play,
  readSprouts,
  refusal,
  startSprouts,
  winner,
} from './sprouts';
import crowded from '../../testing/crowded-sprouts.json';

/** Whether every Curve stays on the visible board. */
function onBoard(board: Board): boolean {
  return board.curves.every(({ points }) =>
    points.every((p) => p.every((v) => v >= 0 && v <= BOARD_SIZE)),
  );
}

/** Plays a whole game with the Computer on both sides, checking every Move it returns. */
function playOut(board: Board, seed: number): Board {
  const random = seededRandom(seed);
  while (winner(board) === null) {
    const move = computerMove(board, 'easy', random);
    expect(refusal(board, move)).toBeNull();
    board = play(board, move);
    expect(onBoard(board)).toBe(true);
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

/** A clock that moves on by `tick` ms each time it is read, so that searches end alike every run. */
function steadyClock(budget: number, tick = 0.01): Thinking {
  let time = 0;
  return { budget, now: () => (time += tick) };
}

/**
 * How far past its budget a Move may run on a real clock: a slow or busy test machine adds some,
 * but a Move that ignores its budget (once nearly ten times over) still fails.
 */
const BUDGET_SLACK = 1.5;

/** Plays normal against easy from `n` starting Dots, normal moving as `seat`; returns the winner. */
function normalAgainstEasy(n: number, seat: PlayerIndex, seed: number): PlayerIndex {
  const random = seededRandom(seed);
  let board = startSprouts(n, 0);
  while (winner(board) === null) {
    const difficulty = board.turn === seat ? 'normal' : 'easy';
    const move = computerMove(board, difficulty, random, steadyClock(2000));
    expect(refusal(board, move)).toBeNull();
    board = play(board, move);
    expect(onBoard(board)).toBe(true);
  }
  return winner(board)!;
}

describe('The Computer at normal, in Sprouts', () => {
  // Known outcomes (Applegate, Jacobson and Sleator 1991): the first player wins with 3, 4 or 5
  // starting Dots and the second with 1 or 2, whatever the other does. So normal, searching to the
  // end, wins every game from the winning seat, against any Moves easy picks.
  it('wins from the first seat with 3 and 4 starting Dots', () => {
    for (const n of [3, 4]) {
      for (let seed = 1; seed <= 4; seed++) {
        expect(normalAgainstEasy(n, 0, seed)).toBe(0);
      }
    }
    // A full search on a steady clock: the result never depends on machine speed, only the run
    // time does, and a CI runner can take several times longer than a laptop.
  }, 30_000);

  it('wins from the second seat with 1 and 2 starting Dots', () => {
    for (const n of [1, 2]) {
      for (let seed = 1; seed <= 4; seed++) {
        expect(normalAgainstEasy(n, 1, seed)).toBe(1);
      }
    }
  });

  it('plays the best Move it has found when its time runs out, at 6 starting Dots', () => {
    const board = startSprouts(6, 0);
    // A clock that runs out almost at once: the search stops long before it is done.
    const move = computerMove(board, 'normal', seededRandom(1), steadyClock(1, 0.5));

    expect(refusal(board, move)).toBeNull();
  });

  it('answers within its time budget at 6 starting Dots', () => {
    const board = startSprouts(6, 0);
    const budget = 300;
    const started = performance.now();

    const move = computerMove(board, 'normal', seededRandom(2), {
      budget,
      now: () => performance.now(),
    });

    expect(performance.now() - started).toBeLessThan(budget * BUDGET_SLACK);
    expect(refusal(board, move)).toBeNull();
  });

  it('answers within its time budget late in a crowded game', () => {
    // After 18 Moves of a seven-Dot game only one pair of Dots is left to join, through narrow
    // gaps: normal once took nearly twice its budget, drawing a Move again after searching.
    const random = seededRandom(4);
    let board = startSprouts(7, 0);
    while (board.moves < 18) {
      board = play(board, computerMove(board, 'easy', random));
    }
    const budget = 600;

    for (let seed = 1; seed <= 3; seed++) {
      const started = performance.now();

      const move = computerMove(board, 'normal', seededRandom(seed), {
        budget,
        now: () => performance.now(),
      });

      expect(performance.now() - started).toBeLessThan(budget * BUDGET_SLACK);
      expect(refusal(board, move)).toBeNull();
    }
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
      expect(onBoard(play(board, move))).toBe(true);
    }
  });

  it('plays to the end the six-Dot games that once stalled', () => {
    for (const seed of [35, 49, 114, 117, 130, 167, 170, 286]) {
      // playOut checks that every Curve stays on the board.
      const end = playOut(startSprouts(6, 0), seed);

      expect(winner(end)).not.toBeNull();
    }
  });
});
