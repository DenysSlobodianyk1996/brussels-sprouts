import { BOARD_SIZE, Point } from './sprouts';
import { ends, freeEnds, play, startBrussels } from './brussels';

/**
 * Two starting Crosses: A at (22, 50) and B at (78, 50), each with Arms pointing east, south, west
 * and north, in that order. Ends are numbered in that order: A's are 0–3, B's 4–7.
 */
const A_EAST = 0;
const A_SOUTH = 1;
const A_NORTH = 3;
const B_WEST = 6;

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
});
