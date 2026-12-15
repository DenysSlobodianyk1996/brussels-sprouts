/**
 * The Brussels Sprouts engine (docs/brussels-sprouts/rules.md, B1–B4, C1–C5). Pure TypeScript, no
 * Angular (ADR-0003). The drawn geometry is the truth (ADR-0004): every Curve is kept as its
 * polyline in board units, and every Arm as a line from its Cross's centre to its tip.
 */

import { BoardSnapshot } from './board-snapshot';
import {
  Point,
  crossesItself,
  distance,
  insertMidpoint,
  meetsAny,
  rayHit,
  round,
  samePoint,
  segmentsOf,
} from './geometry';
import { Edge, regions } from './regions';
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
import { isCoordinate, isObject, isPlayer, isPoint, readCurves, turnAfter } from './saved';

/** How long an Arm is, centre to tip, in board units (a Stroke's may be shorter, to fit). */
export const ARM_LENGTH = 4;

/**
 * A Cross: its centre, the direction its Arms point along (`angle` degrees and `angle + 90`), and
 * the tips of the Arms that are lines of their own. A starting Cross has four; a Cross made by a
 * Stroke has two, the Stroke's, because the Curve it crosses makes its other two.
 */
export interface Cross {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly arms: readonly Point[];
}

/** A Brussels Sprouts position: immutable; `play` returns the next one. */
export interface BrusselsBoard extends Position {
  readonly crosses: readonly Cross[];
}

/** An Arm's end: the Cross it belongs to and its tip. */
export interface End {
  readonly cross: number;
  readonly tip: Point;
}

/** B1: n Crosses, each with four free Arms, spread evenly round the board's centre. */
export function startBrussels(n: number, firstPlayer: PlayerIndex): BrusselsBoard {
  const centre = BOARD_SIZE / 2;
  const radius = n === 1 ? 0 : BOARD_SIZE * 0.28;
  const offset = n === 2 ? 180 : -90;
  const crosses = Array.from({ length: n }, (_, i) => {
    const angle = ((offset + (360 * i) / n) * Math.PI) / 180;
    return startingCross(
      round(centre + radius * Math.cos(angle)),
      round(centre + radius * Math.sin(angle)),
    );
  });
  return { crosses, curves: [], moves: 0, firstPlayer, turn: firstPlayer };
}

function startingCross(x: number, y: number): Cross {
  return {
    x,
    y,
    angle: 0,
    arms: [
      [x + ARM_LENGTH, y],
      [x, y + ARM_LENGTH],
      [x - ARM_LENGTH, y],
      [x, y - ARM_LENGTH],
    ],
  };
}

/**
 * Every Arm's end on the board, numbered in order of Crosses and their Arms. An end is free until a
 * Curve ends on it.
 */
export function ends(board: BrusselsBoard): End[] {
  return board.crosses.flatMap((cross, i) => cross.arms.map((tip) => ({ cross: i, tip })));
}

/** The Free ends: the ends no Curve ends on. They are where a Move may start (B2). */
export function freeEnds(board: BrusselsBoard): number[] {
  return ends(board).flatMap(({ tip }, i) => (isFree(board, tip) ? [i] : []));
}

/** The Free ends a Move starting at `from` may finish on: any other facing a Region with it (C3). */
export function targets(board: BrusselsBoard, from: number): number[] {
  if (!freeEnds(board).includes(from)) {
    return [];
  }
  const neighbours = sharingRegion(board, from);
  return freeEnds(board).filter((end) => end !== from && neighbours.has(end));
}

/**
 * C5: the winner once the player to move has no legal Move (the other player, who moved last), or
 * null while the game goes on. A Move exists while some Region faces two Free ends.
 */
export function winner(board: BrusselsBoard): PlayerIndex | null {
  const free = new Set(freeEnds(board));
  const room = endRegions(board).some((region) => region.filter((e) => free.has(e)).length >= 2);
  return room ? null : other(board.turn);
}

/**
 * B4: how many Moves are left. Every game of n starting Crosses lasts exactly 5n − 2 Moves, and
 * every Move adds one Cross, so n is the Crosses not made by a Stroke.
 */
export function movesLeft(board: BrusselsBoard): number {
  const starting = board.crosses.length - board.moves;
  return 5 * starting - 2 - board.moves;
}

/**
 * The end a finger is on: the nearest Free end within SNAP_RADIUS (never `from`, where the Move
 * started), else, when finishing a Move, the nearest end already joined, so the Move can be refused
 * with its reason. Null when there is none.
 */
export function endNear(board: BrusselsBoard, point: Point, from: number | null): number | null {
  const all = ends(board);
  const free = new Set(freeEnds(board));
  const nearest = (candidates: number[]) => {
    let found: number | null = null;
    let best = SNAP_RADIUS;
    for (const i of candidates) {
      const d = distance(point, all[i].tip);
      if (d <= best) {
        found = i;
        best = d;
      }
    }
    return found;
  };
  const others = all.map((_, i) => i).filter((i) => i !== from);
  return (
    nearest(others.filter((i) => free.has(i))) ??
    (from === null ? null : nearest(others.filter((i) => !free.has(i))))
  );
}

/**
 * Why a Move is illegal, or null when it may be played. A Move still being drawn (`to` null) is
 * checked as far as it goes.
 */
export function refusal(board: BrusselsBoard, move: Move): Refusal | null {
  const { from, to } = move;
  const free = freeEnds(board);
  if (!free.includes(from) || (to !== null && (to === from || !free.includes(to)))) {
    return 'notFree';
  }
  if (to !== null && !sharingRegion(board, from).has(to)) {
    return 'endsApart';
  }
  return crossing(board, curveOf(board, move));
}

/** C2: what the curve crosses, if anything. Touching counts as crossing. */
function crossing(board: BrusselsBoard, curve: readonly Point[]): Refusal | null {
  const segments = segmentsOf(curve);
  if (meetsAny(segments, armSegments(board))) {
    return 'crossesCross';
  }
  if (meetsAny(segments, curveSegments(board))) {
    return 'crossesCurve';
  }
  return crossesItself(curve) ? 'crossesItself' : null;
}

/**
 * Plays a legal Move: draws the Curve between the two Free ends, then the Stroke across its middle
 * (B3), a new Cross whose two free Arms point to either side of the Curve.
 */
export function play(board: BrusselsBoard, move: Move): BrusselsBoard {
  const refused = move.to === null ? 'unfinished' : refusal(board, move);
  if (refused) {
    throw new Error(`Illegal move: ${refused}`);
  }
  const { point: middle, points, index } = insertMidpoint(curveOf(board, move));
  const before = points[Math.max(0, index - 1)];
  const after = points[Math.min(points.length - 1, index + 1)];
  const along = Math.atan2(after[1] - before[1], after[0] - before[0]);
  // The Stroke's Arms must not reach anything else: the new Curve away from its middle, other
  // Curves, Arms or the board's edge. One that would is shortened to half the room it has.
  const obstacles = [
    ...segmentsOf(points).filter((_, k) => k !== index - 1 && k !== index),
    ...curveSegments(board),
    ...armSegments(board),
    ...EDGES,
  ];
  const arm = (side: 1 | -1): Point => {
    const direction: Point = [-Math.sin(along) * side, Math.cos(along) * side];
    const room = Math.min(
      ...obstacles.map(([a, b]) => rayHit(middle, direction, a, b) ?? Infinity),
    );
    const length = Math.min(ARM_LENGTH, room / 2);
    return [round(middle[0] + direction[0] * length), round(middle[1] + direction[1] * length)];
  };
  const stroke: Cross = {
    x: middle[0],
    y: middle[1],
    angle: round((along * 180) / Math.PI),
    arms: [arm(1), arm(-1)],
  };
  return {
    ...board,
    crosses: [...board.crosses, stroke],
    curves: [...board.curves, { player: board.turn, points }],
    moves: board.moves + 1,
    turn: other(board.turn),
  };
}

/** The board in the form History stores: every Cross with its angle, every Curve with its player. */
export function snapshot(board: BrusselsBoard): BoardSnapshot {
  return {
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    marks: board.crosses.map(({ x, y, angle }) => ({ x, y, angle })),
    curves: board.curves.map(({ player, points }) => ({ player, points })),
  };
}

const EDGES: (readonly [Point, Point])[] = [
  [
    [0, 0],
    [BOARD_SIZE, 0],
  ],
  [
    [BOARD_SIZE, 0],
    [BOARD_SIZE, BOARD_SIZE],
  ],
  [
    [BOARD_SIZE, BOARD_SIZE],
    [0, BOARD_SIZE],
  ],
  [
    [0, BOARD_SIZE],
    [0, 0],
  ],
];

/** Points this close to an end's tip, or inside its Cross, are where the finger pressed or lifted. */
const TIP_RADIUS = 2;

/**
 * The Curve a Move draws: its path from the tip of its start Arm to the tip of its end Arm (or as
 * far as it goes), leaving out what lies at the tips or inside their Crosses, and repeated points.
 */
function curveOf(board: BrusselsBoard, { from, to, path }: Move): Point[] {
  const all = ends(board);
  const start = all[from];
  const end = to === null ? null : all[to];
  const atEnd = (p: Point, e: End | null) => {
    if (e === null) {
      return false;
    }
    const cross = board.crosses[e.cross];
    return (
      distance(p, e.tip) <= TIP_RADIUS ||
      distance(p, [cross.x, cross.y]) <= distance(e.tip, [cross.x, cross.y])
    );
  };
  const points = [...path];
  while (points.length && atEnd(points[0], start)) {
    points.shift();
  }
  while (points.length && atEnd(points[points.length - 1], end)) {
    points.pop();
  }
  const curve = [start.tip, ...points, ...(end ? [end.tip] : [])];
  return curve.filter((p, i) => i === 0 || !samePoint(p, curve[i - 1]));
}

function isFree(board: BrusselsBoard, tip: Point): boolean {
  return !board.curves.some(
    ({ points }) => samePoint(points[0], tip) || samePoint(points[points.length - 1], tip),
  );
}

function armSegments(board: BrusselsBoard): (readonly [Point, Point])[] {
  return board.crosses.flatMap(({ x, y, arms }) =>
    arms.map((tip) => [[x, y] as Point, tip] as const),
  );
}

function curveSegments(board: BrusselsBoard): (readonly [Point, Point])[] {
  return board.curves.flatMap(({ points }) => segmentsOf(points));
}

/**
 * The Regions of the board (ADR-0004), each as the ends facing it. The drawing's marks are every
 * Cross's centre and every Arm's tip; its lines are the Arms, and the Curves, each split at the
 * Cross its Stroke made.
 */
function endRegions(board: BrusselsBoard): number[][] {
  const { crosses, curves } = board;
  const all = ends(board);
  const firstTip = crosses.length;
  const firstNew = crosses.length - curves.length;
  const tipAt = (point: Point) => firstTip + all.findIndex(({ tip }) => samePoint(tip, point));
  const marks: Point[] = [...crosses.map(({ x, y }) => [x, y] as Point), ...all.map((e) => e.tip)];
  const arms: Edge[] = all.map(({ cross, tip }, i) => ({
    from: cross,
    to: firstTip + i,
    points: [marks[cross], tip],
  }));
  const halves: Edge[] = curves.flatMap(({ points }, k) => {
    const middle = firstNew + k;
    const split = points.findIndex((p) => samePoint(p, marks[middle]));
    return [
      { from: tipAt(points[0]), to: middle, points: points.slice(0, split + 1) },
      { from: middle, to: tipAt(points[points.length - 1]), points: points.slice(split) },
    ];
  });
  return regions(marks, [...arms, ...halves]).map((region) =>
    region.filter((mark) => mark >= firstTip).map((mark) => mark - firstTip),
  );
}

/** The ends facing a Region with `end`, itself included. */
function sharingRegion(board: BrusselsBoard, end: number): Set<number> {
  return new Set(endRegions(board).flatMap((region) => (region.includes(end) ? region : [])));
}

/**
 * A game in progress as it is saved between visits: plain JSON. The Move count and whose turn it is
 * follow from the Curves and the coin toss, so they are not stored twice.
 */
export interface SavedBrussels {
  readonly crosses: readonly Cross[];
  readonly curves: readonly Curve[];
  readonly firstPlayer: PlayerIndex;
}

export function saveBrussels({ crosses, curves, firstPlayer }: BrusselsBoard): SavedBrussels {
  return { crosses, curves, firstPlayer };
}

/**
 * The board a saved form describes, or null when it can't be read: a wrong shape, or Crosses,
 * Curves and turns out of step with each other (every Move adds one Cross and one Curve, in turn
 * from the first player, between two Arm tips).
 */
export function readBrussels(value: unknown): BrusselsBoard | null {
  if (!isObject(value) || !isPlayer(value['firstPlayer'])) {
    return null;
  }
  const firstPlayer = value['firstPlayer'];
  const { crosses } = value;
  const curves = readCurves(value['curves'], firstPlayer);
  if (
    !Array.isArray(crosses) ||
    !crosses.every(isCross) ||
    !curves ||
    crosses.length <= curves.length
  ) {
    return null;
  }
  const board: BrusselsBoard = {
    crosses: crosses.map(({ x, y, angle, arms }) => ({
      x,
      y,
      angle,
      arms: arms.map(([ax, ay]) => [ax, ay] as const),
    })),
    curves,
    moves: curves.length,
    firstPlayer,
    turn: turnAfter(curves.length, firstPlayer),
  };
  const tips = ends(board).map(({ tip }) => tip);
  const onTip = (p: Point) => tips.some((tip) => samePoint(tip, p));
  return curves.every(({ points }) => onTip(points[0]) && onTip(points[points.length - 1]))
    ? board
    : null;
}

function isCross(value: unknown): value is Cross {
  const arms = isObject(value) ? value['arms'] : null;
  return (
    isObject(value) &&
    isCoordinate(value['x']) &&
    isCoordinate(value['y']) &&
    isCoordinate(value['angle']) &&
    Array.isArray(arms) &&
    (arms.length === 2 || arms.length === 4) &&
    arms.every(isPoint)
  );
}

/** The Brussels Sprouts engine behind the app's small Rules interface. */
export const brussels: Rules<BrusselsBoard> = {
  start: startBrussels,
  starts: freeEnds,
  targets,
  endAt: (board, end) => ends(board)[end].tip,
  endNear,
  refusal,
  play,
  winner,
  movesLeft,
  snapshot,
  save: saveBrussels,
  read: readBrussels,
};
