/**
 * The Computer's choice of Move (A2, ADR-0004): it plans on the Region model, then routes a Curve
 * through the free space of the board and checks it with the engine like any player's Curve. Pure
 * TypeScript, no Angular (ADR-0003), so it runs in a Web Worker.
 */

import { Random, Routing, route, shuffle } from './routing';
import { Point, distance, distanceToSegment } from './geometry';
import { BOARD_SIZE, Board, DOT_RADIUS, Move, play, refusal, starts, targets } from './sprouts';

export type { Random } from './routing';

/** How well the Computer plays Sprouts (A2): the New game setting's values. */
export type Difficulty = 'easy' | 'normal';

/**
 * How to route, in order: first coarse and roomy, keeping well clear of other Dots so that no
 * narrow pinch is left for later Moves; then finer and closer; then off the edge of the board; last,
 * very fine, for a Dot already squeezed against a Curve.
 */
const ROUTINGS: readonly Routing[] = [
  { step: 1, room: 3, overflow: 0 },
  { step: 0.5, room: 1, overflow: 0 },
  { step: 0.5, room: 0, overflow: 0 },
  { step: 0.25, room: 0, overflow: 0 },
  { step: 0.5, room: 0, overflow: 10 },
  { step: 0.25, room: 0, overflow: 10 },
  { step: 0.125, room: 0, overflow: 0 },
];

/**
 * How far a new Dot keeps from other Curves and Dots, and a Curve from other Dots, for a Move to
 * count as roomy: closer, and a later Curve may find no way out of the Dot on that side.
 */
const SPACE = { dot: 3, curve: DOT_RADIUS + 1 };

/**
 * A legal Move for the player to move. Easy (and, until it searches ahead, normal) picks uniformly
 * among the pairs of Dots that face a common Region; if no Curve can be routed for it, it falls
 * back to another. Throws only when the game is over.
 */
export function computerMove(board: Board, _difficulty: Difficulty | null, random: Random): Move {
  const move = drawn(board, shuffle(pairs(board), random), random);
  if (!move) {
    throw new Error('No Move left to play');
  }
  return move;
}

/**
 * A Move the engine accepts joining one of the pairs of Dots, tried in order at each routing, or
 * null when none can be drawn. A roomy Move is preferred; a cramped one is taken only when the
 * routing that found it finds no roomy one.
 */
function drawn(board: Board, candidates: readonly [number, number][], random: Random): Move | null {
  for (const routing of ROUTINGS) {
    let cramped: Move | null = null;
    for (const [from, to] of candidates) {
      const move = routed(board, from, to, routing, random);
      if (move && roomy(board, move)) {
        return move;
      }
      cramped ??= move;
    }
    if (cramped) {
      return cramped;
    }
  }
  // Two Dots too close for the grid may still be joined by a straight line.
  for (const [from, to] of candidates) {
    const ends = [board.dots[from], board.dots[to]].map(({ x, y }) => [x, y] as const);
    const move: Move = { from, to, path: ends };
    if (from !== to && refusal(board, move) === null) {
      return move;
    }
  }
  return null;
}

/** Whether a legal Move leaves room round its new Dot, and passes other Dots with room to spare. */
function roomy(board: Board, move: Move): boolean {
  const after = play(board, move);
  const dot = after.dots[after.dots.length - 1];
  const curve = after.curves[after.curves.length - 1].points;
  const near = (p: Point, points: readonly Point[], space: number) =>
    points.slice(1).some((end, i) => distanceToSegment(p, points[i], end) < space);
  const centre: Point = [dot.x, dot.y];
  const ends = new Set([move.from, move.to]);
  return (
    !board.curves.some(({ points }) => near(centre, points, SPACE.dot)) &&
    !board.dots.some(({ x, y }, i) => !ends.has(i) && distance(centre, [x, y]) < SPACE.dot) &&
    !board.dots.some(({ x, y }, i) => !ends.has(i) && near([x, y], curve, SPACE.curve))
  );
}

/** Every pair of Dots a Move may join (a loop is a Dot paired with itself), each once. */
function pairs(board: Board): [number, number][] {
  return starts(board).flatMap((from) =>
    targets(board, from)
      .filter((to) => to >= from)
      .map((to): [number, number] => [from, to]),
  );
}

/** A Move joining the two Dots that the engine accepts, or null when routing fails. */
function routed(
  board: Board,
  from: number,
  to: number,
  routing: Routing,
  random: Random,
): Move | null {
  const path = route(
    {
      dots: board.dots.map(({ x, y }) => [x, y] as const),
      dotRadius: DOT_RADIUS,
      curves: board.curves.map(({ points }) => points),
      size: BOARD_SIZE,
    },
    from,
    to,
    routing,
    random,
  );
  const move = path && { from, to, path };
  return move && refusal(board, move) === null ? move : null;
}

/** A seeded source of random numbers (mulberry32): the same seed gives the same numbers. */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
