import { BOARD_SIZE, Point } from './sprouts';
import { isBoardSnapshot } from './board-snapshot';
import {
  BrusselsBoard,
  endNear,
  ends,
  freeEnds,
  movesLeft,
  play,
  readBrussels,
  refusal,
  saveBrussels,
  snapshot,
  startBrussels,
  targets,
  winner,
} from './brussels';
import { playOut, seededRandom } from '../../testing/brussels-playout';

/**
 * Two starting Crosses: A at (22, 50) and B at (78, 50), each with Arms pointing east, south, west
 * and north, in that order. Ends are numbered in that order: A's are 0–3, B's 4–7.
 */
const A_EAST = 0;
const A_SOUTH = 1;
const A_WEST = 2;
const A_NORTH = 3;
const B_SOUTH = 5;
const B_WEST = 6;
const B_NORTH = 7;

/** A straight curve from A's east tip (26, 50) to B's west tip (74, 50). */
const A_TO_B = {
  from: A_EAST,
  to: B_WEST,
  path: [
    [26, 50],
    [50, 50],
    [74, 50],
  ] as Point[],
};

/**
 * A whole game with one Cross, at (50, 50): a loop round its south-east corner, a loop round its
 * north-west corner, then a curve joining the outer Arms of the two Strokes. Three Moves (B4).
 */
export const ONE_CROSS_GAME: Point[][] = [
  [
    [54, 50],
    [60, 50],
    [60, 60],
    [50, 60],
    [50, 54],
  ],
  [
    [46, 50],
    [40, 50],
    [40, 40],
    [50, 40],
    [50, 46],
  ],
  [
    [62.83, 62.83],
    [70, 70],
    [70, 30],
    [37.17, 37.17],
  ],
];

/** Plays a scripted Move, finding its ends the way a finger does. */
function draw(board: BrusselsBoard, path: Point[]): BrusselsBoard {
  const from = endNear(board, path[0], null)!;
  return play(board, { from, to: endNear(board, path[path.length - 1], from), path });
}

describe('Brussels Sprouts', () => {
  it('B1: the board starts with n Crosses, each with four free Arms, clear of the edges', () => {
    for (let n = 1; n <= 5; n++) {
      const board = startBrussels(n, 0);

      expect(board.crosses).toHaveLength(n);
      for (const cross of board.crosses) {
        expect(cross.arms).toHaveLength(4);
        expect(cross.x).toBeGreaterThan(BOARD_SIZE * 0.1);
        expect(cross.x).toBeLessThan(BOARD_SIZE * 0.9);
        expect(cross.y).toBeGreaterThan(BOARD_SIZE * 0.1);
        expect(cross.y).toBeLessThan(BOARD_SIZE * 0.9);
      }
      expect(freeEnds(board)).toHaveLength(4 * n);
      expect(board.curves).toEqual([]);
      expect(board.moves).toBe(0);
    }
  });

  it('B2: a Move joins two Free ends with a curve, and they are no longer free', () => {
    const board = play(startBrussels(2, 0), A_TO_B);

    expect(board.curves).toHaveLength(1);
    expect(board.curves[0].player).toBe(0);
    expect(board.curves[0].points[0]).toEqual([26, 50]);
    expect(board.curves[0].points.at(-1)).toEqual([74, 50]);
    expect(freeEnds(board)).not.toContain(A_EAST);
    expect(freeEnds(board)).not.toContain(B_WEST);
    expect(board.moves).toBe(1);
    expect(board.turn).toBe(1);
  });

  it('B2: the two Free ends may belong to the same Cross (a loop)', () => {
    const board = play(startBrussels(2, 0), {
      from: A_EAST,
      to: A_SOUTH,
      path: [
        [26, 50],
        [34, 50],
        [34, 62],
        [22, 62],
        [22, 54],
      ],
    });

    expect(board.curves).toHaveLength(1);
    expect(freeEnds(board)).not.toContain(A_EAST);
    expect(freeEnds(board)).not.toContain(A_SOUTH);
    expect(freeEnds(board)).toContain(A_NORTH);
  });

  it('B3: the Stroke makes a new Cross at the middle of the curve, its two free Arms one on each side', () => {
    const board = play(startBrussels(2, 0), A_TO_B);

    expect(board.crosses).toHaveLength(3);
    const stroke = board.crosses[2];
    expect([stroke.x, stroke.y]).toEqual([50, 50]);
    expect(stroke.angle).toBe(0); // along the curve; the Stroke runs across it
    const newEnds = ends(board).filter(({ cross }) => cross === 2);
    expect(newEnds.map(({ tip }) => tip)).toEqual([
      [50, 54],
      [50, 46],
    ]);
    expect(freeEnds(board)).toHaveLength(8 - 2 + 2);
  });

  describe('B4: every game lasts exactly 5n − 2 Moves, however it is played', () => {
    const cases = [
      { n: 1, moves: 3, winner: 'first' },
      { n: 2, moves: 8, winner: 'second' },
      { n: 3, moves: 13, winner: 'first' },
      { n: 4, moves: 18, winner: 'second' },
      { n: 5, moves: 23, winner: 'first' },
    ] as const;

    for (const { n, moves, winner: expected } of cases) {
      it(`${n} Cross${n > 1 ? 'es' : ''}: ${moves} Moves, so the ${expected} player wins`, () => {
        for (const seed of [1, 2, 3]) {
          const firstPlayer = seed % 2 === 0 ? 1 : 0;
          const positions = playOut(startBrussels(n, firstPlayer), seededRandom(seed * 100 + n));
          const last = positions[positions.length - 1];

          expect(last.moves).toBe(moves);
          expect(positions.slice(0, -1).every((board) => winner(board) === null)).toBe(true);
          expect(winner(last)).toBe(expected === 'first' ? firstPlayer : 1 - firstPlayer);
        }
      }, 30_000);
    }

    it('counts the Moves left down from 5n − 2 to none at the end', () => {
      const positions = playOut(startBrussels(3, 0), seededRandom(7));

      expect(positions.map(movesLeft)).toEqual([13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
    });
  });

  describe('C2: a curve must not cross itself, another curve or a Cross', () => {
    it('refuses a curve that crosses an Arm', () => {
      const move = {
        from: A_NORTH,
        to: B_WEST,
        path: [
          [22, 46],
          [24, 42],
          [25, 56],
          [74, 50],
        ] as Point[],
      };

      expect(refusal(startBrussels(2, 0), move)).toBe('crossesCross');
    });

    it('refuses a curve that crosses another curve', () => {
      const board = play(startBrussels(2, 0), A_TO_B);
      const move = {
        from: A_NORTH,
        to: B_SOUTH,
        path: [
          [22, 46],
          [50, 60],
          [78, 54],
        ] as Point[],
      };

      expect(refusal(board, move)).toBe('crossesCurve');
    });

    it('refuses a curve that crosses itself, while it is still being drawn', () => {
      const move = {
        from: A_NORTH,
        to: null,
        path: [
          [22, 46],
          [22, 30],
          [40, 30],
          [40, 40],
          [15, 35],
        ] as Point[],
      };

      expect(refusal(startBrussels(2, 0), move)).toBe('crossesItself');
    });

    it('lets a legal curve through while it is being drawn', () => {
      const move = {
        from: A_EAST,
        to: null,
        path: [
          [26, 50],
          [40, 50],
        ] as Point[],
      };

      expect(refusal(startBrussels(2, 0), move)).toBeNull();
    });
  });

  describe('B2: only Free ends can be joined', () => {
    it('refuses an end a curve already ends on, and joining an end to itself', () => {
      const board = play(startBrussels(2, 0), A_TO_B);

      expect(refusal(board, { from: A_EAST, to: A_SOUTH, path: [[26, 50]] })).toBe('notFree');
      expect(refusal(board, { from: A_SOUTH, to: B_WEST, path: [[22, 54]] })).toBe('notFree');
      expect(refusal(board, { from: A_SOUTH, to: A_SOUTH, path: [[22, 54]] })).toBe('notFree');
    });

    it('finds the end a finger is on: the nearest Free end within the snap radius', () => {
      const board = play(startBrussels(2, 0), A_TO_B);

      expect(endNear(board, [27, 51], null)).toBe(A_SOUTH); // A's east end is taken
      expect(endNear(board, [27, 51], A_SOUTH)).toBe(A_EAST); // so a Move there is refused
      expect(endNear(board, [21, 46], null)).toBe(A_NORTH);
      expect(endNear(board, [50, 80], null)).toBeNull();
    });
  });

  describe('C3: two Free ends can be joined only if they face into the same Region', () => {
    const looped = () => draw(startBrussels(1, 0), ONE_CROSS_GAME[0]);
    /** The Stroke's Arms: 4 points into the loop, 5 out of it. */
    const INSIDE = 4;
    const OUTSIDE = 5;

    it('refuses a curve between a Free end inside a loop and one outside it', () => {
      const board = looped();

      expect(ends(board)[INSIDE].tip).toEqual([57.17, 57.17]);
      expect(ends(board)[OUTSIDE].tip).toEqual([62.83, 62.83]);
      expect(refusal(board, { from: INSIDE, to: A_WEST, path: [[57, 57]] })).toBe('endsApart');
    });

    it('offers as targets only the other Free ends that share a Region with the start', () => {
      const board = looped();

      expect(targets(board, INSIDE)).toEqual([]);
      expect(targets(board, A_WEST)).toEqual([A_NORTH, OUTSIDE]);
    });
  });

  describe('C5: a player with no legal move has lost', () => {
    it('ends when no Region faces two Free ends; the player who moved last wins', () => {
      let board = startBrussels(1, 1);
      for (const path of ONE_CROSS_GAME) {
        expect(winner(board)).toBeNull();
        board = draw(board, path);
      }

      expect(board.moves).toBe(3);
      expect(freeEnds(board)).toHaveLength(4);
      expect(winner(board)).toBe(1);
    });
  });

  it('gives the final board in the History form: every Cross with its angle, every Curve with its player', () => {
    const board = play(play(startBrussels(2, 0), A_TO_B), {
      from: A_NORTH,
      to: B_NORTH,
      path: [
        [22, 46],
        [22, 30],
        [78, 30],
        [78, 46],
      ],
    });

    const shot = snapshot(board);

    expect(isBoardSnapshot(JSON.parse(JSON.stringify(shot)))).toBe(true);
    expect(shot.marks).toEqual([
      { x: 22, y: 50, angle: 0 },
      { x: 78, y: 50, angle: 0 },
      { x: 50, y: 50, angle: 0 },
      { x: 50, y: 30, angle: 0 },
    ]);
    expect(shot.curves.map((c) => c.player)).toEqual([0, 1]);
  });

  describe('the saved form of a game in progress', () => {
    const inProgress = () => draw(draw(startBrussels(1, 1), ONE_CROSS_GAME[0]), ONE_CROSS_GAME[1]);

    it('round-trips through JSON to an identical position', () => {
      const board = inProgress();

      expect(readBrussels(JSON.parse(JSON.stringify(saveBrussels(board))))).toEqual(board);
    });

    it('round-trips a board before the first Move', () => {
      const board = startBrussels(3, 0);

      expect(readBrussels(JSON.parse(JSON.stringify(saveBrussels(board))))).toEqual(board);
    });

    it('reads anything else as no board', () => {
      const saved = JSON.parse(JSON.stringify(saveBrussels(inProgress())));
      const broken = [
        null,
        'board',
        [],
        { ...saved, firstPlayer: 2 },
        { ...saved, crosses: 'many' },
        { ...saved, crosses: [{ x: 50, y: 50, angle: 0, arms: [] }] },
        { ...saved, crosses: saved.crosses.slice(0, 2) }, // fewer Crosses than Moves allow
        { ...saved, curves: [saved.curves[1], saved.curves[0]] }, // out of turn
        {
          ...saved,
          curves: [
            {
              ...saved.curves[0],
              points: [
                [1, 1],
                [2, 2],
              ],
            },
            saved.curves[1],
          ],
        }, // not between Arms
      ];

      for (const value of broken) {
        expect(readBrussels(value)).toBeNull();
      }
    });
  });
});
