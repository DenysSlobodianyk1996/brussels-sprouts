/**
 * The Computer's choice of Move (A2, ADR-0004): it plans on the Region model, then routes a Curve
 * through the free space of the board and checks it with the engine like any player's Curve. Pure
 * TypeScript, no Angular (ADR-0003), so it runs in a Web Worker.
 */

import { Random, Routing, route, shuffle } from './routing';
import { Point, distance, distanceToSegment } from './geometry';
import { BOARD_SIZE, Board, DOT_RADIUS, Move, play, refusal, starts, targets } from './sprouts';
import { OutOfTime, Option, Solver, labelled, options, positionOf } from './sprouts-search';

export type { Random } from './routing';

/** How well the Computer plays Sprouts (A2): the New game setting's values. */
export type Difficulty = 'easy' | 'normal';

/** How long the Computer may think over a Move, and the clock it reads, in ms. */
export interface Thinking {
  readonly budget: number;
  readonly now: () => number;
}

/** About 2 seconds a Move (A2). */
export const THINKING: Thinking = { budget: 2000, now: () => Date.now() };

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
 * How much free space, in board units, a Move must leave for it to count as roomy: between its new
 * Dot and other Curves and Dots, and between its Curve and other Dots. Less, and a later Curve may
 * find no way out of a Dot on that side, though the Region model says it has one.
 */
const ROOMY = 1.5;

/**
 * Below this much free space a Move may wall a Dot in where the Region model sees a way out (two
 * Dots' disks touching, say): it is played only when nothing else can be drawn.
 */
const SAFE = 0.5;

/** How many routings `drawn` tries for a roomy Move before it settles for the roomiest it has. */
const ROOMY_TRIES = 2;

/** The positions normal has solved, kept from Move to Move: each search starts from the last. */
const solver = new Solver();

/**
 * The shares of the budget the search may take, and drawing its Move after it: routing one more
 * Curve, or falling back to any Move, may take what is left.
 */
const SEARCH_SHARE = 0.5;
const DRAWING_SHARE = 0.8;

/**
 * The share of the budget after which any Move found so far is played: the rest is left for the
 * routing under way to finish.
 */
const FALLBACK_SHARE = 0.9;

/**
 * How many Curves normal routes for a pair of Dots before it tries another pair: for a winning
 * Move, and for one whose outcome is still open.
 */
const ATTEMPTS = 40;
const OPEN_ATTEMPTS = 4;

/**
 * A legal Move for the player to move. Easy picks uniformly among the pairs of Dots that face a
 * common Region. Normal searches the Region model to the end and plays a winning Move whenever it
 * finds one it can draw; when its time runs out, it plays a Move it has not seen lose. Either falls
 * back to any Move it can draw, so it never stalls while one is left. Throws only when the game
 * is over.
 */
export function computerMove(
  board: Board,
  difficulty: Difficulty | null,
  random: Random,
  thinking: Thinking = THINKING,
): Move {
  const start = thinking.now();
  const late = () => thinking.now() > start + thinking.budget * FALLBACK_SHARE;
  // Every legal Move routed on the way, kept for when time runs out.
  const found = new Roomiest(board);
  const move =
    (difficulty === 'normal' ? planned(board, random, thinking, found) : null) ??
    drawn(board, shuffle(pairs(board), random), random, late, found);
  if (!move) {
    throw new Error('No Move left to play');
  }
  return move;
}

/**
 * Normal's Move: every Region-level Move is searched until the budget's search share runs out.
 * Then it draws a Move that leads to a winning position if it found one, else to one whose outcome
 * is still open; null if it draws none in time, or every Move loses.
 */
function planned(
  board: Board,
  random: Random,
  { budget, now }: Thinking,
  found: Roomiest,
): Move | null {
  const start = now();
  const deadline = start + budget * SEARCH_SHARE;
  const end = start + budget * DRAWING_SHARE;
  const winning: Option[] = [];
  const open: Option[] = [];
  for (const option of shuffle(options(positionOf(board)), random)) {
    if (open.length) {
      open.push(option);
      continue;
    }
    try {
      if (!solver.wins(option.position, deadline, now)) {
        winning.push(option);
      }
    } catch (error) {
      if (!(error instanceof OutOfTime)) {
        throw error;
      }
      open.push(option);
    }
  }
  const late = () => now() > end;
  // Any Move will do once every one loses: `drawn` finds one.
  return (
    realized(board, winning, random, ATTEMPTS, late, found) ??
    realized(board, open, random, OPEN_ATTEMPTS, late, found)
  );
}

/**
 * A Curve for one of the Region-level Moves that leads to the very position it plans (the Region,
 * and which pieces of the drawing fall on which side), or null when none is found in `attempts`
 * tries a pair of Dots, or in time; a Curve that leaves too little room is never taken.
 */
function realized(
  board: Board,
  wanted: readonly Option[],
  random: Random,
  attempts: number,
  late: () => boolean,
  found: Roomiest,
): Move | null {
  const targets = new Set(wanted.map((option) => labelled(option.position)));
  const pairs = new Map<string, Option[]>();
  wanted.forEach((option) => {
    const key = `${option.from}-${option.to}`;
    pairs.set(key, [...(pairs.get(key) ?? []), option]);
  });
  const best = new Roomiest(board);
  for (const options of pairs.values()) {
    const { from, to } = options[0];
    for (const routing of ways(board, options, random).slice(0, attempts)) {
      if (late()) {
        return best.safe ? best.move : null;
      }
      const move = routed(board, from, to, routing, random);
      if (move) {
        found.offer(move);
      }
      if (move && targets.has(labelled(positionOf(play(board, move)))) && best.offer(move)) {
        return move;
      }
    }
  }
  return best.safe ? best.move : null;
}

/**
 * Ways to route the Curve of planned Moves between the same two Dots: the usual routings; then out
 * of and into the Dots through each corner they have, to reach each Region they face; then finer
 * routings, for a narrow Region; then, for Moves that split their Region, round the Dots that should
 * end up on one side; last, out of the way past each side of every other Dot.
 */
function ways(board: Board, options: readonly Option[], random: Random): Routing[] {
  const { from, to } = options[0];
  const at = (dot: number): Point => [board.dots[dot].x, board.dots[dot].y];
  const round = (side: readonly number[]) => enclosing(at(from), side.map(at));
  const enclosings = options.flatMap(({ sides }) =>
    (sides ?? []).filter((side) => side.length).map(round),
  );
  const passing = shuffle(
    board.dots.flatMap((_, i) =>
      i === from || i === to
        ? []
        : AROUND.map(([dx, dy]): Point[] => [[at(i)[0] + dx, at(i)[1] + dy]]),
    ),
    random,
  );
  return [
    ...ROUTINGS.slice(0, 3),
    ...shuffle(throughCorners(board, from, to), random),
    ...ROUTINGS.slice(3, 4),
    ...enclosings.flatMap((vias) => ROUTINGS.slice(0, 3).map((routing) => ({ ...routing, vias }))),
    ...passing.flatMap((vias) => ROUTINGS.slice(0, 2).map((routing) => ({ ...routing, vias }))),
  ];
}

/** Routings out of and into the two Dots through each pair of their corners. */
function throughCorners(board: Board, from: number, to: number): Routing[] {
  const through =
    from === to
      ? corners(board, from).map((p) => [p])
      : corners(board, from).flatMap((a) => corners(board, to).map((b) => [a, b]));
  return through.flatMap((vias) => ROUTINGS.slice(1, 3).map((routing) => ({ ...routing, vias })));
}

/**
 * A point a little way into each corner of a Dot, between two Curves that meet at it (each corner
 * faces a Region); four round a Dot that no Curve meets yet.
 */
function corners(board: Board, dot: number): Point[] {
  const { x, y } = board.dots[dot];
  const angles = board.curves
    .flatMap(({ points }) =>
      points.flatMap((p, k) =>
        p[0] === x && p[1] === y
          ? [points[k - 1], points[k + 1]].filter((q) => q !== undefined)
          : [],
      ),
    )
    .map(([qx, qy]) => Math.atan2(qy - y, qx - x))
    .sort((a, b) => a - b);
  const bisectors = angles.length
    ? angles.map((a, i) => (a + (angles[i + 1] ?? angles[0] + 2 * Math.PI)) / 2)
    : DIRECTIONS.filter((_, i) => i % 2 === 0);
  return bisectors.map((t): Point => [x + CORNER * Math.cos(t), y + CORNER * Math.sin(t)]);
}

/** How far into a corner of a Dot a Curve aims to leave or reach it, in board units. */
const CORNER = 3;

/**
 * Turning points for a Curve from `start` that goes round `dots`: past each in turn by the angle
 * it lies at from `start`, beside it on one side, beyond it, and beside it on the other.
 */
function enclosing(start: Point, dots: readonly Point[]): Point[] {
  const angle = ([x, y]: Point) => Math.atan2(y - start[1], x - start[0]);
  return [...dots]
    .sort((a, b) => angle(a) - angle(b))
    .flatMap((dot) => {
      const a = angle(dot);
      return [-1, 0, 1].map((turn): Point => {
        const t = a + turn * TURN;
        return [dot[0] + ENCLOSE * Math.cos(t), dot[1] + ENCLOSE * Math.sin(t)];
      });
    });
}

/** How far from a Dot a Curve going round it passes, in board units, and how it turns round it. */
const ENCLOSE = 4;
const TURN = (110 * Math.PI) / 180;

/** Eight directions round a Dot, in radians. */
const DIRECTIONS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

/** Where a Curve may pass a Dot it goes out of its way for, relative to the Dot. */
const AROUND: readonly Point[] = [
  [6, 0],
  [-6, 0],
  [0, 6],
  [0, -6],
];

/**
 * A Move the engine accepts joining one of the pairs of Dots, tried in order at each routing, or
 * null when none can be drawn. A roomy Move is preferred; when the first few routings find none,
 * the roomiest Move found so far is taken if it is safe, and any only when no routing finds a
 * safe one. Once it is `late`, the roomiest Move found so far is taken (`best` may hold some
 * already), or else the first found.
 */
function drawn(
  board: Board,
  candidates: readonly [number, number][],
  random: Random,
  late: () => boolean,
  best: Roomiest,
): Move | null {
  const tries = (routings: (from: number, to: number) => readonly Routing[]) => {
    for (const [from, to] of candidates) {
      for (const routing of routings(from, to)) {
        if (best.move && late()) {
          return true;
        }
        const move = routed(board, from, to, routing, random);
        if (move && best.offer(move)) {
          return true;
        }
      }
    }
    return false;
  };
  const rounds = [
    ...ROUTINGS.slice(0, ROOMY_TRIES).map((routing) => () => [routing]),
    // Nothing roomy the usual way: through each corner of the ends, where the Curve's middle (its
    // new Dot) falls elsewhere.
    (from: number, to: number) => throughCorners(board, from, to).slice(0, 6),
    ...ROUTINGS.slice(ROOMY_TRIES).map((routing) => () => [routing]),
  ];
  for (const [i, round] of rounds.entries()) {
    if (tries(round)) {
      return best.move;
    }
    if (best.safe && i + 1 >= ROOMY_TRIES) {
      return best.move;
    }
  }
  if (best.move) {
    return best.move;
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

/** The roomiest of the legal Moves offered to it. */
class Roomiest {
  move: Move | null = null;
  private room = -Infinity;

  constructor(private readonly board: Board) {}

  /** Whether the roomiest Move leaves room enough to be safe. */
  get safe(): boolean {
    return this.room >= SAFE;
  }

  /** Keeps the Move if it is the roomiest yet; says whether it is roomy enough to play at once. */
  offer(move: Move): boolean {
    const room = space(this.board, move);
    if (room > this.room) {
      this.move = move;
      this.room = room;
    }
    return room >= ROOMY;
  }
}

/**
 * The free space a legal Move leaves, in board units: the least gap between its new Dot and other
 * Curves and Dots, or between its Curve and other Dots.
 */
export function space(board: Board, move: Move): number {
  const after = play(board, move);
  const dot = after.dots[after.dots.length - 1];
  const curve = after.curves[after.curves.length - 1].points;
  const centre: Point = [dot.x, dot.y];
  const gap = (p: Point, points: readonly Point[]) =>
    Math.min(...points.slice(1).map((end, i) => distanceToSegment(p, points[i], end)));
  const others = board.dots.flatMap(({ x, y }, i): Point[] =>
    i === move.from || i === move.to ? [] : [[x, y]],
  );
  return Math.min(
    ...board.curves.map(({ points }) => gap(centre, points) - DOT_RADIUS),
    ...others.map((p) => distance(centre, p) - 2 * DOT_RADIUS),
    ...others.map((p) => gap(p, curve) - DOT_RADIUS),
    // Room for a Dot on each side of a later Curve through the narrows.
    narrowest(curve) - 2 * DOT_RADIUS - 1,
  );
}

/**
 * How close a Curve comes to itself away from its ends, in board units: a loop whose way back runs
 * close along its way out leaves a sliver inside that no later Curve may be able to use.
 */
function narrowest(curve: readonly Point[]): number {
  const ends = [curve[0], curve[curve.length - 1]];
  const along = [0];
  curve.slice(1).forEach((p, i) => along.push(along[i] + distance(curve[i], p)));
  const inner = curve
    .map((p, i) => ({ p, at: along[i] }))
    .filter(({ p }) => ends.every((end) => distance(p, end) > NEAR_END));
  let least = Infinity;
  inner.forEach((a, i) =>
    inner.slice(i + 1).forEach((b) => {
      const d = distance(a.p, b.p);
      if (b.at - a.at > 3 * d + 1) {
        least = Math.min(least, d);
      }
    }),
  );
  return least;
}

/** How near its ends a Curve may come close to itself, as every loop does, in board units. */
const NEAR_END = DOT_RADIUS + 4;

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
