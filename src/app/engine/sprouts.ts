/**
 * The Sprouts engine (docs/brussels-sprouts/rules.md, S1–S6, C1–C5). Pure TypeScript, no Angular
 * (ADR-0003). The drawn geometry is the truth (ADR-0004): every Curve is kept as its polyline in
 * board units, and a Move is judged on that geometry.
 */

import { BoardSnapshot } from './board-snapshot';
import {
  Point,
  crossesItself,
  distance,
  distanceToSegment,
  insertMidpoint,
  meetsAny,
  round,
  samePoint,
  segmentsOf,
} from './geometry';
import { Edge, faces, regions } from './regions';
import {
  BOARD_SIZE,
  Curve,
  Move,
  PlayerIndex,
  Position,
  Refusal,
  Rules,
  SNAP_RADIUS,
  other,
} from './rules';
import { isCoordinate, isObject, isPlayer, readCurves, turnAfter } from './saved';

export { BOARD_SIZE, SNAP_RADIUS } from './rules';
export type { Curve, Move, PlayerIndex, Point, Refusal } from './rules';

/** A Dot's radius: a curve passing closer than this to a Dot runs through it (C2). */
export const DOT_RADIUS = 2;

export interface Dot {
  readonly x: number;
  readonly y: number;
  readonly lives: number;
}

/** A Sprouts position: immutable; `play` returns the next one. */
export interface Board extends Position {
  readonly dots: readonly Dot[];
}

/** S1: n Dots, each with three Lives, spread evenly on a circle round the board's centre. */
export function startSprouts(n: number, firstPlayer: PlayerIndex): Board {
  const centre = BOARD_SIZE / 2;
  const radius = BOARD_SIZE * 0.28;
  const offset = n === 2 ? 180 : -90;
  const dots = Array.from({ length: n }, (_, i) => {
    const angle = ((offset + (360 * i) / n) * Math.PI) / 180;
    return {
      x: round(centre + radius * Math.cos(angle)),
      y: round(centre + radius * Math.sin(angle)),
      lives: 3,
    };
  });
  return { dots, curves: [], moves: 0, firstPlayer, turn: firstPlayer };
}

/** The Dots a Move may start from: those with Lives left (S5). */
export function starts(board: Board): number[] {
  return board.dots.flatMap((dot, i) => (dot.lives > 0 ? [i] : []));
}

/**
 * The Dots a Move starting at `from` may end on: any other Dot with Lives that faces a Region with
 * it (C3), or `from` itself for a loop.
 */
export function targets(board: Board, from: number): number[] {
  const neighbours = sharingRegion(board, from);
  return board.dots.flatMap((dot, i) =>
    dot.lives >= (i === from ? 2 : 1) && board.dots[from].lives > 0 && neighbours.has(i) ? [i] : [],
  );
}

/**
 * C5: the winner once the player to move has no legal Move (the other player, who moved last), or
 * null while the game goes on. A Move exists while some Region faces a Dot with two Lives (a loop)
 * or two Dots with a Life each.
 */
export function winner(board: Board): PlayerIndex | null {
  const room = regionsOf(board).some((region) => {
    const lives = region.map((i) => board.dots[i].lives).filter((l) => l > 0);
    return lives.length >= 2 || lives.some((l) => l >= 2);
  });
  return room ? null : other(board.turn);
}

/** The board in the form History stores (`BoardSnapshot`): every Dot, every Curve with its player. */
export function snapshot(board: Board): BoardSnapshot {
  return {
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    marks: board.dots.map(({ x, y }) => ({ x, y })),
    curves: board.curves.map(({ player, points }) => ({ player, points })),
  };
}

/** The Dot nearest to `point` within SNAP_RADIUS, or null when there is none. */
export function dotNear(board: Board, point: Point): number | null {
  let nearest: number | null = null;
  let best = SNAP_RADIUS;
  board.dots.forEach((dot, i) => {
    const d = distance(point, centre(dot));
    if (d <= best) {
      nearest = i;
      best = d;
    }
  });
  return nearest;
}

/**
 * Why a Move is illegal, or null when it may be played. A Move still being drawn (`to` null) is
 * checked as far as it goes.
 */
export function refusal(board: Board, move: Move): Refusal | null {
  const { from, to } = move;
  if (board.dots[from].lives === 0 || (to !== null && board.dots[to].lives === 0)) {
    return 'full';
  }
  if (from === to && board.dots[from].lives < 2) {
    return 'loopNeedsTwoLives';
  }
  if (to !== null && !sharingRegion(board, from).has(to)) {
    return 'differentRegions';
  }
  const curve = curveOf(board, move);
  if (to !== null && curve.length < 2) {
    return 'crossesItself'; // a loop that never left its Dot
  }
  return crossing(board, move, curve);
}

/** C2: what the curve crosses, if anything. Touching counts as crossing. */
function crossing(board: Board, move: Move, curve: readonly Point[]): Refusal | null {
  const segments = segmentsOf(curve);
  const last = segments.length - 1;
  const throughDot = board.dots.some((dot, i) =>
    segments.some(([a, b], k) => {
      // A curve leaves its start through its first segment and reaches its end through its last.
      const ownEnd = (i === move.from && k === 0) || (i === move.to && k === last);
      return !ownEnd && distanceToSegment([dot.x, dot.y], a, b) < DOT_RADIUS;
    }),
  );
  if (throughDot) {
    return 'crossesDot';
  }
  if (
    meetsAny(
      segments,
      board.curves.flatMap(({ points }) => segmentsOf(points)),
    )
  ) {
    return 'crossesCurve';
  }
  return crossesItself(curve) ? 'crossesItself' : null;
}

/** Plays a legal Move: draws the Curve, uses the Lives of its ends and puts a new Dot at its middle. */
export function play(board: Board, move: Move): Board {
  const { from, to } = move;
  const refused = to === null ? 'unfinished' : refusal(board, move);
  if (refused) {
    throw new Error(`Illegal move: ${refused}`);
  }
  const { point: middle, points } = insertMidpoint(curveOf(board, move));
  const dots = board.dots.map((dot, i) =>
    i === from || i === to ? { ...dot, lives: dot.lives - (from === to ? 2 : 1) } : dot,
  );
  return {
    ...board,
    dots: [...dots, { x: middle[0], y: middle[1], lives: 1 }],
    curves: [...board.curves, { player: board.turn, points }],
    moves: board.moves + 1,
    turn: other(board.turn),
  };
}

/**
 * The Curve a Move draws: its path from the centre of its start Dot to the centre of its end Dot
 * (or as far as it goes), leaving out what lies inside the end Dots and repeated points.
 */
function curveOf(board: Board, { from, to, path }: Move): Point[] {
  const start = centre(board.dots[from]);
  const end = to === null ? null : centre(board.dots[to]);
  const inside = (p: Point, c: Point | null) => c !== null && distance(p, c) <= DOT_RADIUS;
  const points = [...path];
  while (points.length && inside(points[0], start)) {
    points.shift();
  }
  while (points.length && inside(points[points.length - 1], end)) {
    points.pop();
  }
  const curve = [start, ...points, ...(end ? [end] : [])];
  return curve.filter((p, i) => i === 0 || !samePoint(p, curve[i - 1]));
}

/** The Regions of the board (ADR-0004), each as the Dots facing it. */
function regionsOf(board: Board): number[][] {
  return regions(board.dots.map(centre), edgesOf(board));
}

/**
 * The Regions of the board with their boundaries (ADR-0004): for each Region, a walk round each
 * connected piece of the drawing facing it, as the Dots it passes in order, once per corner.
 */
export function boundariesOf(board: Board): number[][][] {
  return faces(board.dots.map(centre), edgesOf(board));
}

/** Every Curve as two edges of the drawing, split at its new Dot. */
function edgesOf(board: Board): Edge[] {
  const { dots, curves } = board;
  const firstNew = dots.length - curves.length;
  const at = (point: Point) => dots.findIndex((dot) => samePoint(centre(dot), point));
  return curves.flatMap(({ points }, k) => {
    const middle = firstNew + k;
    const split = points.findIndex((p) => samePoint(p, centre(dots[middle])));
    return [
      { from: at(points[0]), to: middle, points: points.slice(0, split + 1) },
      { from: middle, to: at(points[points.length - 1]), points: points.slice(split) },
    ];
  });
}

/** The Dots facing a Region with `dot`, itself included. */
function sharingRegion(board: Board, dot: number): Set<number> {
  return new Set(regionsOf(board).flatMap((region) => (region.includes(dot) ? region : [])));
}

function centre(dot: Dot): Point {
  return [dot.x, dot.y];
}

/**
 * A game in progress as it is saved between visits: plain JSON. The Move count and whose turn it is
 * follow from the Curves and the coin toss, so they are not stored twice.
 */
export interface SavedSprouts {
  readonly dots: readonly Dot[];
  readonly curves: readonly Curve[];
  readonly firstPlayer: PlayerIndex;
}

export function saveSprouts({ dots, curves, firstPlayer }: Board): SavedSprouts {
  return { dots, curves, firstPlayer };
}

/**
 * The board a saved form describes, or null when it can't be read: a wrong shape, or Dots, Curves
 * and turns out of step with each other (every Move adds one Dot and one Curve, in turn from the
 * first player).
 */
export function readSprouts(value: unknown): Board | null {
  if (!isObject(value) || !isPlayer(value['firstPlayer'])) {
    return null;
  }
  const firstPlayer = value['firstPlayer'];
  const { dots } = value;
  const curves = readCurves(value['curves'], firstPlayer);
  if (!Array.isArray(dots) || !dots.every(isDot) || !curves || dots.length <= curves.length) {
    return null;
  }
  return {
    dots: dots.map(({ x, y, lives }) => ({ x, y, lives })),
    curves,
    moves: curves.length,
    firstPlayer,
    turn: turnAfter(curves.length, firstPlayer),
  };
}

function isDot(value: unknown): value is Dot {
  return (
    isObject(value) &&
    isCoordinate(value['x']) &&
    isCoordinate(value['y']) &&
    Number.isInteger(value['lives']) &&
    (value['lives'] as number) >= 0 &&
    (value['lives'] as number) <= 3
  );
}

/** The Sprouts engine behind the app's small Rules interface. */
export const sprouts: Rules<Board> = {
  start: startSprouts,
  starts,
  targets,
  endAt: (board, dot) => centre(board.dots[dot]),
  endNear: (board, point) => dotNear(board, point),
  refusal,
  play,
  winner,
  // A Sprouts game's length depends on how it is played (S6).
  movesLeft: () => null,
  snapshot,
  save: saveSprouts,
  read: readSprouts,
};
