import { isBoardSnapshot } from './board-snapshot';
import {
  BOARD_SIZE,
  SNAP_RADIUS,
  Board,
  Move,
  Point,
  dotNear,
  play,
  readSprouts,
  refusal,
  saveSprouts,
  snapshot,
  startSprouts,
  starts,
  targets,
  winner,
} from './sprouts';

/** Two starting Dots: A at (22, 50) and B at (78, 50). */
const A = 0;
const B = 1;

describe('Sprouts', () => {
  it('S1: the board starts with n Dots, each with three Lives, clear of the edges', () => {
    for (let n = 2; n <= 6; n++) {
      const board = startSprouts(n, 0);

      expect(board.dots).toHaveLength(n);
      for (const dot of board.dots) {
        expect(dot.lives).toBe(3);
        expect(dot.x).toBeGreaterThan(BOARD_SIZE * 0.1);
        expect(dot.x).toBeLessThan(BOARD_SIZE * 0.9);
        expect(dot.y).toBeGreaterThan(BOARD_SIZE * 0.1);
        expect(dot.y).toBeLessThan(BOARD_SIZE * 0.9);
      }
      expect(board.curves).toEqual([]);
      expect(board.moves).toBe(0);
    }
  });

  it('S2, S3: a Move joins two Dots with Lives, and each end uses one Life', () => {
    const board = play(startSprouts(2, 0), {
      from: A,
      to: B,
      path: [
        [22, 50],
        [50, 50],
        [78, 50],
      ],
    });

    expect(board.dots[A].lives).toBe(2);
    expect(board.dots[B].lives).toBe(2);
    expect(board.curves).toHaveLength(1);
    expect(board.curves[0].player).toBe(0);
  });

  it('S2, S3: a loop from a Dot back to itself uses two of its Lives', () => {
    const board = play(startSprouts(2, 0), loopAround(A));

    expect(board.dots[A].lives).toBe(1);
    expect(board.dots[B].lives).toBe(3);
  });

  it('S4: the new Dot sits at the middle of the curve and starts with one Life', () => {
    const board = play(startSprouts(2, 0), {
      from: A,
      to: B,
      path: [
        [22, 50],
        [22, 20],
        [78, 20],
        [78, 50],
      ],
    });

    expect(board.dots).toHaveLength(3);
    expect(board.dots[2]).toEqual({ x: 50, y: 20, lives: 1 });
  });

  it('C1: the turn passes to the other player after each Move', () => {
    let board = startSprouts(3, 1);
    expect(board.turn).toBe(1);

    board = play(board, straight(board, 0, 1));
    expect(board.turn).toBe(0);
    expect(board.moves).toBe(1);
    expect(board.curves[0].player).toBe(1);

    board = play(board, straight(board, 1, 2));
    expect(board.turn).toBe(1);
    expect(board.moves).toBe(2);
  });

  describe('S5: a Dot with no Lives left is full', () => {
    /** A has made two loops' worth of ends: a loop (2) and a curve to B (1). */
    function withFullA(): Board {
      const board = play(startSprouts(2, 0), loopAround(A));
      return play(board, {
        from: A,
        to: B,
        path: [
          [22, 50],
          [50, 70],
          [78, 50],
        ],
      });
    }

    it('no curve may start or end on it', () => {
      const board = withFullA();

      expect(board.dots[A].lives).toBe(0);
      expect(starts(board)).not.toContain(A);
      expect(targets(board, B)).not.toContain(A);
      expect(
        refusal(board, {
          from: B,
          to: A,
          path: [
            [78, 50],
            [50, 90],
            [22, 50],
          ],
        }),
      ).toBe('full');
      expect(
        refusal(board, {
          from: A,
          to: B,
          path: [
            [22, 50],
            [50, 90],
            [78, 50],
          ],
        }),
      ).toBe('full');
    });

    it('a loop needs two Lives, so a Dot with one Life cannot loop', () => {
      const board = play(startSprouts(2, 0), loopAround(A));

      expect(board.dots[A].lives).toBe(1);
      expect(targets(board, A)).not.toContain(A);
      expect(refusal(board, loopAround(A))).toBe('loopNeedsTwoLives');
    });

    it('Dots with Lives are where a Move may start and end, the start itself only for a loop', () => {
      const board = startSprouts(3, 0);

      expect(starts(board)).toEqual([0, 1, 2]);
      expect(targets(board, 0)).toEqual([0, 1, 2]);
      expect(refusal(board, straight(board, 0, 1))).toBeNull();
    });
  });

  describe('C2: a curve must not cross itself, another curve or a Dot', () => {
    /** A and B joined by a straight curve, with its new Dot M at (50, 50). */
    const M = 2;
    function joined(): Board {
      return play(startSprouts(2, 0), {
        from: A,
        to: B,
        path: [
          [22, 50],
          [78, 50],
        ],
      });
    }

    it('refuses a curve that crosses another curve', () => {
      const board = joined();
      const move: Move = {
        from: A,
        to: M,
        path: [
          [22, 50],
          [30, 70],
          [40, 30],
          [50, 50],
        ],
      };

      expect(refusal(board, move)).toBe('crossesCurve');
      expect(() => play(board, move)).toThrow();
    });

    it('refuses a curve that crosses itself', () => {
      const path: Point[] = [
        [22, 50],
        [40, 20],
        [60, 40],
        [60, 20],
        [40, 40],
        [78, 50],
      ];

      expect(refusal(startSprouts(2, 0), { from: A, to: B, path })).toBe('crossesItself');
    });

    it('refuses a curve that runs through a Dot', () => {
      const board = startSprouts(4, 0); // (50, 22), (78, 50), (50, 78), (22, 50)

      expect(
        refusal(board, {
          from: 0,
          to: 2,
          path: [
            [50, 22],
            [78, 50],
            [50, 78],
          ],
        }),
      ).toBe('crossesDot');
    });

    it('refuses a loop that never goes round anything', () => {
      const board = startSprouts(2, 0);

      expect(refusal(board, { from: A, to: A, path: [[22, 50]] })).toBe('crossesItself');
      expect(
        refusal(board, {
          from: A,
          to: A,
          path: [
            [22, 50],
            [10, 50],
            [22, 50],
          ],
        }),
      ).toBe('crossesItself');
    });

    it('lets curves meet at a Dot they both end on', () => {
      const board = joined();

      expect(
        refusal(board, {
          from: A,
          to: M,
          path: [
            [22, 50],
            [36, 30],
            [50, 50],
          ],
        }),
      ).toBeNull();
      expect(
        refusal(board, {
          from: M,
          to: B,
          path: [
            [50, 50],
            [64, 70],
            [78, 50],
          ],
        }),
      ).toBeNull();
    });

    it('is checked while the curve is still being drawn', () => {
      const board = joined();

      expect(
        refusal(board, {
          from: A,
          to: null,
          path: [
            [22, 50],
            [30, 70],
            [35, 60],
          ],
        }),
      ).toBeNull();
      expect(
        refusal(board, {
          from: A,
          to: null,
          path: [
            [22, 50],
            [30, 70],
            [40, 30],
          ],
        }),
      ).toBe('crossesCurve');
    });
  });

  describe('C3: two ends can be joined only if they face into the same Region', () => {
    /** Three Dots, (50, 22), (74.25, 64) and (25.75, 64), with a loop from the first round the second. */
    function enclosed(): Board {
      return play(startSprouts(3, 0), {
        from: 0,
        to: 0,
        path: [
          [50, 22],
          [90, 40],
          [90, 85],
          [60, 85],
          [60, 40],
          [50, 22],
        ],
      });
    }

    it('refuses a curve between a Dot inside a loop and a Dot outside it', () => {
      const board = enclosed();

      expect(refusal(board, straight(board, 1, 2))).toBe('differentRegions');
      expect(refusal(board, straight(board, 2, 1))).toBe('differentRegions');
    });

    it('offers as targets only the Dots that share a Region with the start', () => {
      const board = enclosed();
      const middle = 3; // the loop's new Dot, facing both inside and outside

      expect(targets(board, 1)).toEqual([0, 1, middle]);
      expect(targets(board, 2)).toEqual([0, 2, middle]);
      expect(targets(board, middle)).toEqual([0, 1, 2]);
    });
  });

  describe('C5: a player with no legal move has lost', () => {
    it('the game goes on while some Region has room for a Move', () => {
      const board = startSprouts(2, 0);

      expect(winner(board)).toBeNull();
      expect(winner(playAll(board, SHORTEST_TWO_DOT_GAME.slice(0, 3)))).toBeNull();
    });

    it('ends when the player to move has no legal Move; the other player, who moved last, wins', () => {
      const board = playAll(startSprouts(2, 0), SHORTEST_TWO_DOT_GAME);

      // Two Dots keep a Life each, but they face no Region together.
      expect(board.dots.filter((dot) => dot.lives > 0)).toHaveLength(2);
      expect(board.turn).toBe(0);
      expect(winner(board)).toBe(1);
      expect(winner(playAll(startSprouts(2, 1), SHORTEST_TWO_DOT_GAME))).toBe(0);
    });

    it('ends when a single Dot is left with one Life', () => {
      const board = playAll(startSprouts(2, 0), LONGEST_TWO_DOT_GAME);

      expect(board.dots.filter((dot) => dot.lives > 0)).toEqual([
        expect.objectContaining({ lives: 1 }),
      ]);
      expect(winner(board)).toBe(0);
    });
  });

  describe('S6: a game with n Dots lasts at least 2n and at most 3n − 1 Moves', () => {
    it('one Dot: always 2 Moves', () => {
      const loop = play(startSprouts(1, 0), {
        from: 0,
        to: 0,
        path: [
          [50, 22],
          [30, 50],
          [50, 80],
          [70, 50],
          [50, 22],
        ],
      });
      expect(winner(loop)).toBeNull();

      const board = play(loop, straight(loop, 0, 1));

      expect(board.moves).toBe(2);
      expect(winner(board)).toBe(1);
    });

    it('two Dots: the shortest game lasts 4 Moves', () => {
      const board = playAll(startSprouts(2, 0), SHORTEST_TWO_DOT_GAME);

      expect(board.moves).toBe(4);
      expect(winner(board)).not.toBeNull();
    });

    it('two Dots: the longest game lasts 5 Moves', () => {
      const board = playAll(startSprouts(2, 0), LONGEST_TWO_DOT_GAME);

      expect(board.moves).toBe(5);
      expect(winner(board)).not.toBeNull();
    });
  });

  it('gives the final board in the History form: every Dot and every Curve with its player', () => {
    const board = playAll(startSprouts(2, 1), SHORTEST_TWO_DOT_GAME);

    const final = snapshot(board);

    expect(isBoardSnapshot(JSON.parse(JSON.stringify(final)))).toBe(true);
    expect(final).toMatchObject({ width: BOARD_SIZE, height: BOARD_SIZE });
    expect(final.marks).toEqual(board.dots.map(({ x, y }) => ({ x, y })));
    expect(final.curves.map((curve) => curve.player)).toEqual([1, 0, 1, 0]);
    expect(final.curves[1].points).toEqual([
      [22, 50],
      [22, 20],
      [50, 20],
      [78, 20],
      [78, 50],
    ]);
  });

  describe('the saved form of a game in progress', () => {
    /** Three Moves in from a coin toss player 2 won: a loop, a curve and a curve to a new Dot. */
    function threeMovesIn(): Board {
      let board = play(startSprouts(2, 1), loopAround(A));
      board = play(board, straight(board, A, B));
      return play(board, {
        from: B,
        to: 3,
        path: [
          [78, 50],
          [70, 80],
          [50, 50],
        ],
      });
    }

    it('round-trips through JSON to an identical position', () => {
      const board = threeMovesIn();

      const restored = readSprouts(JSON.parse(JSON.stringify(saveSprouts(board))));

      expect(restored).toEqual(board);
      expect(restored?.turn).toBe(0);
      expect(restored?.moves).toBe(3);
    });

    it('round-trips a board before the first Move', () => {
      const board = startSprouts(4, 1);

      expect(readSprouts(JSON.parse(JSON.stringify(saveSprouts(board))))).toEqual(board);
    });

    it('reads anything else as no board', () => {
      const saved = saveSprouts(threeMovesIn());
      const unreadable: unknown[] = [
        null,
        42,
        'board',
        [],
        {},
        { ...saved, dots: 'none' },
        { ...saved, dots: [] },
        { ...saved, dots: [{ x: 1, y: 2 }] },
        { ...saved, dots: [{ x: 1, y: 2, lives: 4 }] },
        { ...saved, dots: [{ x: 1, y: 2, lives: 1.5 }] },
        { ...saved, dots: [{ x: 'a', y: 2, lives: 1 }] },
        { ...saved, curves: null },
        {
          ...saved,
          curves: [
            {
              player: 2,
              points: [
                [0, 0],
                [1, 1],
              ],
            },
          ],
        },
        { ...saved, curves: [{ player: 0, points: [[0, 0]] }] },
        {
          ...saved,
          curves: [
            {
              player: 0,
              points: [
                [0, 'x'],
                [1, 1],
              ],
            },
          ],
        },
        { ...saved, firstPlayer: 2 },
        // More Curves than new Dots: Moves and Dots out of step.
        { ...saved, dots: saved.dots.slice(0, 3) },
        // Curves not drawn in turn from the first player.
        { ...saved, firstPlayer: 0 },
      ];

      for (const value of unreadable) {
        expect(readSprouts(value)).toBeNull();
      }
    });
  });

  it('finds the Dot a finger is on: the nearest within the snap radius', () => {
    const board = startSprouts(2, 0);

    expect(dotNear(board, [22 + SNAP_RADIUS - 1, 50])).toBe(A);
    expect(dotNear(board, [80, 52])).toBe(B);
    expect(dotNear(board, [22 + SNAP_RADIUS + 1, 50])).toBeNull();
  });
});

/** A loop leaving `dot` upwards and coming back from below. */
function loopAround(dot: number): Move {
  const { x, y } = startSprouts(2, 0).dots[dot];
  return {
    from: dot,
    to: dot,
    path: [
      [x, y],
      [x - 10, y - 10],
      [x - 15, y],
      [x - 10, y + 10],
      [x, y],
    ],
  };
}

/**
 * Two Dots, A (22, 50) and B (78, 50), played out in 4 Moves: A–B straight (new Dot at (50, 50)),
 * A–B over the top (new Dot at (50, 20)), A–B under the bottom (new Dot at (50, 80)), then the
 * middle Dot to the top one. The bottom Dot and the newest one are left with a Life each, apart.
 */
const SHORTEST_TWO_DOT_GAME: Move[] = [
  {
    from: A,
    to: B,
    path: [
      [22, 50],
      [78, 50],
    ],
  },
  {
    from: A,
    to: B,
    path: [
      [22, 50],
      [22, 20],
      [78, 20],
      [78, 50],
    ],
  },
  {
    from: A,
    to: B,
    path: [
      [22, 50],
      [22, 80],
      [78, 80],
      [78, 50],
    ],
  },
  {
    from: 2,
    to: 3,
    path: [
      [50, 50],
      [50, 20],
    ],
  },
];

/**
 * Two Dots played out in 5 Moves: A–B straight (new Dot 2 at (50, 50)); a loop at A on its left
 * (new Dot 3 at (5, 50)); B round the top to Dot 3 (new Dot 4 at (41.5, 15)); B under to Dot 2
 * (new Dot 5 at (64, 70)); Dot 4 round the outside to Dot 5. One Life is left.
 */
const LONGEST_TWO_DOT_GAME: Move[] = [
  {
    from: A,
    to: B,
    path: [
      [22, 50],
      [78, 50],
    ],
  },
  {
    from: A,
    to: A,
    path: [
      [22, 50],
      [10, 40],
      [5, 50],
      [10, 60],
      [22, 50],
    ],
  },
  {
    from: B,
    to: 3,
    path: [
      [78, 50],
      [78, 15],
      [5, 15],
      [5, 50],
    ],
  },
  {
    from: B,
    to: 2,
    path: [
      [78, 50],
      [78, 70],
      [50, 70],
      [50, 50],
    ],
  },
  {
    from: 4,
    to: 5,
    path: [
      [41.5, 15],
      [41.5, 5],
      [95, 5],
      [95, 90],
      [64, 90],
      [64, 70],
    ],
  },
];

function playAll(board: Board, moves: readonly Move[]): Board {
  return moves.reduce(play, board);
}

/** A straight curve between two Dots. */
function straight(board: Board, from: number, to: number): Move {
  const a = board.dots[from];
  const b = board.dots[to];
  return {
    from,
    to,
    path: [
      [a.x, a.y],
      [b.x, b.y],
    ],
  };
}
