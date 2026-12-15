/**
 * The Sprouts engine (docs/brussels-sprouts/rules.md, S1–S6, C1–C5). Pure TypeScript, no Angular
 * (ADR-0003). The drawn geometry is the truth (ADR-0004): every Curve is kept as its polyline in
 * board units, and a Move is judged on that geometry.
 */

import { BoardSnapshot } from './board-snapshot';
import { Point, distance, distanceToSegment, samePoint, segmentsMeet } from './geometry';
import { Edge, regions } from './regions';

/** The board is a BOARD_SIZE x BOARD_SIZE square of board units, whatever the screen. */
export const BOARD_SIZE = 100;

/** A Dot's radius: a curve passing closer than this to a Dot runs through it (C2). */
export const DOT_RADIUS = 2;

/** How far from a Dot's centre a finger may press or lift and still be on it, in board units. */
export const SNAP_RADIUS = 7;

export type { Point } from './geometry';
export type PlayerIndex = 0 | 1;

export interface Dot {
  readonly x: number;
  readonly y: number;
  readonly lives: number;
}

export interface Curve {
  readonly player: PlayerIndex;
  readonly points: readonly Point[];
}

/** A Sprouts position: immutable; `play` returns the next one. */
export interface Board {
  readonly dots: readonly Dot[];
  readonly curves: readonly Curve[];
  /** Moves played so far. */
  readonly moves: number;
  /** Who moved first (C1, the coin toss). */
  readonly firstPlayer: PlayerIndex;
  /** Whose Move it is. */
  readonly turn: PlayerIndex;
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

/**
 * A Move as drawn: the Dot it starts from, the Dot it ends on (the same one for a loop; null while
 * it is still being drawn), and the pointer's path in board units. The path may start and end
 * anywhere near the two Dots: the engine joins it to their centres.
 */
export interface Move {
  readonly from: number;
  readonly to: number | null;
  readonly path: readonly Point[];
}

/** Why a Move is illegal; the UI translates it. */
export type Refusal =
  | 'full'
  | 'loopNeedsTwoLives'
  | 'differentRegions'
  | 'crossesDot'
  | 'crossesCurve'
  | 'crossesItself';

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
  return room ? null : board.turn === 0 ? 1 : 0;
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
  const segments = curve.slice(1).map((end, i) => [curve[i], end] as const);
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
  const others = board.curves.flatMap(({ points }) =>
    points.slice(1).map((end, i) => [points[i], end] as const),
  );
  if (segments.some(([a, b]) => others.some(([c, d]) => segmentsMeet(a, b, c, d)))) {
    return 'crossesCurve';
  }
  const selfCrossing = segments.some(([a, b], i) =>
    segments.slice(i + 1).some(([c, d]) => segmentsMeet(a, b, c, d)),
  );
  return selfCrossing ? 'crossesItself' : null;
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
    turn: board.turn === 0 ? 1 : 0,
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
  const { dots, curves } = board;
  const firstNew = dots.length - curves.length;
  const at = (point: Point) => dots.findIndex((dot) => samePoint(centre(dot), point));
  const edges: Edge[] = curves.flatMap(({ points }, k) => {
    const middle = firstNew + k;
    const split = points.findIndex((p) => samePoint(p, centre(dots[middle])));
    return [
      { from: at(points[0]), to: middle, points: points.slice(0, split + 1) },
      { from: middle, to: at(points[points.length - 1]), points: points.slice(split) },
    ];
  });
  return regions(dots.map(centre), edges);
}

/** The Dots facing a Region with `dot`, itself included. */
function sharingRegion(board: Board, dot: number): Set<number> {
  return new Set(regionsOf(board).flatMap((region) => (region.includes(dot) ? region : [])));
}

function centre(dot: Dot): Point {
  return [dot.x, dot.y];
}

/** The point halfway along a polyline, and the polyline with that point added as a vertex. */
function insertMidpoint(points: readonly Point[]): { point: Point; points: Point[] } {
  const lengths = points.slice(1).map((p, i) => distance(points[i], p));
  let remaining = lengths.reduce((sum, l) => sum + l, 0) / 2;
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i]) {
      const t = lengths[i] === 0 ? 0 : remaining / lengths[i];
      const [ax, ay] = points[i];
      const [bx, by] = points[i + 1];
      const point: Point = [round(ax + (bx - ax) * t), round(ay + (by - ay) * t)];
      const rest = points.slice(i + 1);
      const before = points.slice(0, i + 1);
      const duplicate = samePoint(point, before[before.length - 1]) || samePoint(point, rest[0]);
      return { point, points: duplicate ? [...before, ...rest] : [...before, point, ...rest] };
    }
    remaining -= lengths[i];
  }
  throw new Error('A curve needs at least two points');
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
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
  const { dots, curves } = value;
  const firstPlayer = value['firstPlayer'];
  if (!Array.isArray(dots) || !dots.every(isDot) || !Array.isArray(curves)) {
    return null;
  }
  const moves = curves.length;
  const inTurn = curves.every(
    (curve, i) =>
      isCurve(curve) && curve.player === (i % 2 === 0 ? firstPlayer : other(firstPlayer)),
  );
  if (!inTurn || dots.length <= moves) {
    return null;
  }
  return {
    dots: dots.map(({ x, y, lives }) => ({ x, y, lives })),
    curves: curves.map(({ player, points }: Curve) => ({
      player,
      points: points.map(([x, y]) => [x, y] as const),
    })),
    moves,
    firstPlayer,
    turn: moves % 2 === 0 ? firstPlayer : other(firstPlayer),
  };
}

function other(player: PlayerIndex): PlayerIndex {
  return player === 0 ? 1 : 0;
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

function isCurve(value: unknown): value is Curve {
  const points = isObject(value) ? value['points'] : null;
  return (
    isObject(value) &&
    isPlayer(value['player']) &&
    Array.isArray(points) &&
    points.length >= 2 &&
    points.every((p) => Array.isArray(p) && p.length === 2 && p.every(isCoordinate))
  );
}

function isPlayer(value: unknown): value is PlayerIndex {
  return value === 0 || value === 1;
}

function isCoordinate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
