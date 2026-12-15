/**
 * The Computer in Brussels Sprouts (A2, ADR-0004): any legal Move, with no Difficulty, since skill
 * can't change the result (B4). It picks two Free ends facing the same Region, nearer pairs first
 * so the board crowds slowly, and routes a Curve between them through the board's free space on a
 * grid, keeping clear of Curves and Arms. The engine judges every Curve, as it would a player's; if
 * a route fails or is refused it falls back to another pair. Pure TypeScript, no Angular (ADR-0003),
 * so it runs in a Web Worker.
 */

import { BrusselsBoard, ends, freeEnds, refusal, targets } from './brussels';
import { distance, distanceToSegment } from './geometry';
import type { Random } from './routing';
import { BOARD_SIZE, Move, Point } from './rules';

/** A legal Move for the player to move. Throws only when the game is over. */
export function brusselsComputerMove(board: BrusselsBoard, random: Random): Move {
  const pairs = freeEnds(board).flatMap((from) =>
    targets(board, from)
      .filter((to) => to > from)
      .map((to) => [from, to]),
  );
  const all = ends(board);
  const near = pairs
    .map(([from, to]) => ({
      from,
      to,
      key: distance(all[from].tip, all[to].tip) * (0.5 + random()),
    }))
    .sort((a, b) => a.key - b.key);
  for (const { from, to } of near) {
    const path = route(board, from, to);
    const move = path && { from, to, path };
    if (move && refusal(board, move) === null) {
      return move;
    }
  }
  // Two Free ends too close for the grid may still be joined by a straight line.
  for (const { from, to } of near) {
    const move: Move = { from, to, path: [all[from].tip, all[to].tip] };
    if (refusal(board, move) === null) {
      return move;
    }
  }
  throw new Error(
    pairs.length ? `No Curve could be routed for ${pairs.length} pairs` : 'No Move left to play',
  );
}

/** Grid spacing, in board units. */
const STEP = 0.25;
/** Cells closer than this to a line are blocked; more than STEP/√2, so a step can't slip across one. */
const CLEARANCE = 0.2;
/** Beyond this distance a line no longer pushes the route away. */
const INFLUENCE = 6;
const SIZE = BOARD_SIZE / STEP + 1;

/**
 * A path from Free end `from` to Free end `to`: out of each tip along its Arm, then the cheapest way
 * across the grid, preferring room around it. Null when the grid has no way through.
 */
function route(board: BrusselsBoard, from: number, to: number): Point[] | null {
  const all = ends(board);
  const exit = (end: number): Point => {
    const { cross, tip } = all[end];
    const { x, y } = board.crosses[cross];
    const length = Math.hypot(tip[0] - x, tip[1] - y);
    const out = Math.min(0.8, length / 2);
    return [tip[0] + ((tip[0] - x) / length) * out, tip[1] + ((tip[1] - y) / length) * out];
  };
  const [start, goal] = [exit(from), exit(to)];
  const room = roomField(board);
  const cells = cheapestPath(room, cellOf(start), cellOf(goal));
  if (!cells) {
    return null;
  }
  const points = straighten(cells).map(pointOf);
  return [all[from].tip, start, ...points, goal, all[to].tip];
}

/** For each grid cell, its distance to the nearest Curve, Arm or board edge (at most INFLUENCE). */
function roomField(board: BrusselsBoard): Float64Array {
  const field = new Float64Array(SIZE * SIZE).fill(INFLUENCE);
  const segments: [Point, Point][] = [
    ...board.crosses.flatMap(({ x, y, arms }) =>
      arms.map((tip) => [[x, y], tip] as [Point, Point]),
    ),
    ...board.curves.flatMap(({ points }) =>
      points.slice(1).map((p, i) => [points[i], p] as [Point, Point]),
    ),
  ];
  for (const [a, b] of segments) {
    const [i0, i1] = range(Math.min(a[0], b[0]), Math.max(a[0], b[0]));
    const [j0, j1] = range(Math.min(a[1], b[1]), Math.max(a[1], b[1]));
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const d = distanceToSegment([i * STEP, j * STEP], a, b);
        if (d < field[i * SIZE + j]) {
          field[i * SIZE + j] = d;
        }
      }
    }
  }
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const edge = Math.min(i, j, SIZE - 1 - i, SIZE - 1 - j) * STEP;
      field[i * SIZE + j] = Math.min(field[i * SIZE + j], edge);
    }
  }
  return field;
}

function range(low: number, high: number): [number, number] {
  return [
    Math.max(0, Math.floor((low - INFLUENCE) / STEP)),
    Math.min(SIZE - 1, Math.ceil((high + INFLUENCE) / STEP)),
  ];
}

function cellOf([x, y]: Point): number {
  return Math.round(x / STEP) * SIZE + Math.round(y / STEP);
}

function pointOf(cell: number): Point {
  return [Math.floor(cell / SIZE) * STEP, (cell % SIZE) * STEP];
}

const NEIGHBOURS = [-1, 0, 1].flatMap((di) =>
  [-1, 0, 1].flatMap((dj) => (di || dj ? [[di, dj, Math.hypot(di, dj) * STEP]] : [])),
);

/** Dijkstra over the grid; a cell costs more the less room it has; blocked cells can't be entered. */
function cheapestPath(room: Float64Array, start: number, goal: number): number[] | null {
  // Right by the two ends a route may squeeze past short Arms; the engine judges the result.
  const nearEnd = (cell: number) =>
    [start, goal].some(
      (end) =>
        Math.abs(Math.floor(cell / SIZE) - Math.floor(end / SIZE)) <= 2 &&
        Math.abs((cell % SIZE) - (end % SIZE)) <= 2,
    );
  const cost = new Float64Array(SIZE * SIZE).fill(Infinity);
  const previous = new Int32Array(SIZE * SIZE).fill(-1);
  const heap = new MinHeap();
  cost[start] = 0;
  heap.push(start, 0);
  while (heap.size) {
    const [cell, c] = heap.pop();
    if (cell === goal) {
      const path = [goal];
      for (let p = previous[goal]; p !== -1; p = previous[p]) {
        path.unshift(p);
      }
      return path;
    }
    if (c > cost[cell]) {
      continue;
    }
    const [i, j] = [Math.floor(cell / SIZE), cell % SIZE];
    for (const [di, dj, length] of NEIGHBOURS) {
      const [ni, nj] = [i + di, j + dj];
      const next = ni * SIZE + nj;
      if (ni < 0 || nj < 0 || ni >= SIZE || nj >= SIZE) {
        continue;
      }
      if (room[next] < CLEARANCE && !nearEnd(next)) {
        continue;
      }
      const nc = c + length * (1 + 20 / Math.max(room[next], 0.05));
      if (nc < cost[next]) {
        cost[next] = nc;
        previous[next] = cell;
        heap.push(next, nc);
      }
    }
  }
  return null;
}

/** Drops the cells in the middle of straight runs. */
function straighten(cells: number[]): number[] {
  const step = (a: number, b: number) => b - a;
  return cells.filter(
    (cell, k) =>
      k === 0 || k === cells.length - 1 || step(cells[k - 1], cell) !== step(cell, cells[k + 1]),
  );
}

class MinHeap {
  private readonly items: [number, number][] = [];

  get size(): number {
    return this.items.length;
  }

  push(value: number, priority: number): void {
    const items = this.items;
    items.push([value, priority]);
    for (let i = items.length - 1; i > 0;) {
      const parent = (i - 1) >> 1;
      if (items[parent][1] <= items[i][1]) {
        break;
      }
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }

  pop(): [number, number] {
    const items = this.items;
    const top = items[0];
    const last = items.pop()!;
    if (items.length) {
      items[0] = last;
      for (let i = 0; ;) {
        const [l, r] = [2 * i + 1, 2 * i + 2];
        let smallest = i;
        if (l < items.length && items[l][1] < items[smallest][1]) smallest = l;
        if (r < items.length && items[r][1] < items[smallest][1]) smallest = r;
        if (smallest === i) break;
        [items[smallest], items[i]] = [items[i], items[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}
