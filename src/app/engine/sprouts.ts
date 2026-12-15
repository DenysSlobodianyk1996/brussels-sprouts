/**
 * The Sprouts engine (docs/brussels-sprouts/rules.md, S1–S6, C1–C5). Pure TypeScript, no Angular
 * (ADR-0003). The drawn geometry is the truth (ADR-0004): every Curve is kept as its polyline in
 * board units, and a Move is judged on that geometry.
 */

/** The board is a BOARD_SIZE x BOARD_SIZE square of board units, whatever the screen. */
export const BOARD_SIZE = 100;

/** A Dot's radius: a curve passing closer than this to a Dot runs through it (C2). */
export const DOT_RADIUS = 2;

export type Point = readonly [number, number];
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
 * A Move as drawn: the Dot it starts from, the Dot it ends on (the same one for a loop), and the
 * pointer's path in board units. The path may start and end anywhere near the two Dots: the engine
 * joins it to their centres.
 */
export interface Move {
  readonly from: number;
  readonly to: number;
  readonly path: readonly Point[];
}

/** Why a Move is illegal; the UI translates it. */
export type Refusal = 'full' | 'loopNeedsTwoLives';

/** The Dots a Move may start from: those with Lives left (S5). */
export function starts(board: Board): number[] {
  return board.dots.flatMap((dot, i) => (dot.lives > 0 ? [i] : []));
}

/** The Dots a Move starting at `from` may end on: any other Dot with Lives, or `from` itself for a loop. */
export function targets(board: Board, from: number): number[] {
  return board.dots.flatMap((dot, i) =>
    dot.lives >= (i === from ? 2 : 1) && board.dots[from].lives > 0 ? [i] : [],
  );
}

/** Why a Move is illegal, or null when it may be played. */
export function refusal(board: Board, move: Move): Refusal | null {
  const { from, to } = move;
  if (board.dots[from].lives === 0 || board.dots[to].lives === 0) {
    return 'full';
  }
  if (from === to && board.dots[from].lives < 2) {
    return 'loopNeedsTwoLives';
  }
  return null;
}

/** Plays a legal Move: draws the Curve, uses the Lives of its ends and puts a new Dot at its middle. */
export function play(board: Board, move: Move): Board {
  const refused = refusal(board, move);
  if (refused) {
    throw new Error(`Illegal move: ${refused}`);
  }
  const points = curveOf(board, move);
  const { point: middle, points: split } = insertMidpoint(points);
  const dots = board.dots.map((dot, i) =>
    i === move.from || i === move.to
      ? { ...dot, lives: dot.lives - (move.from === move.to ? 2 : 1) }
      : dot,
  );
  return {
    ...board,
    dots: [...dots, { x: middle[0], y: middle[1], lives: 1 }],
    curves: [...board.curves, { player: board.turn, points: split }],
    moves: board.moves + 1,
    turn: board.turn === 0 ? 1 : 0,
  };
}

/** The Curve a Move draws: its path, minus what lies inside its end Dots, from centre to centre. */
function curveOf(board: Board, move: Move): Point[] {
  const from = board.dots[move.from];
  const to = board.dots[move.to];
  const path = [...move.path];
  while (path.length && distance(path[0], [from.x, from.y]) <= DOT_RADIUS) {
    path.shift();
  }
  while (path.length && distance(path[path.length - 1], [to.x, to.y]) <= DOT_RADIUS) {
    path.pop();
  }
  return [[from.x, from.y], ...path, [to.x, to.y]];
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
      return { point, points: [...points.slice(0, i + 1), point, ...points.slice(i + 1)] };
    }
    remaining -= lengths[i];
  }
  throw new Error('A curve needs at least two points');
}

function distance([ax, ay]: Point, [bx, by]: Point): number {
  return Math.hypot(bx - ax, by - ay);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
