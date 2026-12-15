/**
 * Routing a Computer Curve through the free space of the board (ADR-0004). The board is sampled as
 * a square grid; grid points too close to a Curve, a Dot or the edge are blocked, and the cheapest
 * path of grid steps joins the two Dots. A step costs more the closer it runs to something, so
 * paths keep to the middle of the space they pass through and leave room for later Moves on both
 * sides. Pure TypeScript, no Angular (ADR-0003).
 *
 * Paths move one grid step at a time along the axes (never diagonally), so two paths that share no
 * grid point can't cross. Every blocked distance is more than half a step, so a step between two
 * free points can't cross a Curve or run through a Dot either.
 */

import { Point, distance, distanceToSegment, segmentsMeet } from './geometry';

/** A random number in [0, 1), as `Math.random` gives. */
export type Random = () => number;

/** How far routed Curves keep from the board's edges, in board units. */
const EDGE_MARGIN = 1;

/** How strongly a path is pushed away from what is near it. */
const CROWDING = 6;

/** How much more a step off the board costs than one on it. */
const OFF_BOARD = 20;

export interface Obstacles {
  /** Every Dot's centre, the two ends included. */
  readonly dots: readonly Point[];
  readonly dotRadius: number;
  /** Every Curve on the board, as polylines. */
  readonly curves: readonly (readonly Point[])[];
  /** The board is a `size` x `size` square. */
  readonly size: number;
}

/** How a path is looked for. */
export interface Routing {
  /** The grid step, in board units: a finer grid finds narrower ways but takes longer. */
  readonly step: number;
  /**
   * How far the path keeps from Curves, and from Dots other than its ends beyond their radius, so
   * that its new Dot and later Moves have room.
   */
  readonly room: number;
  /** How far off the board the path may go where there is no other way, at a high cost. */
  readonly overflow: number;
}

/**
 * A path from the Dot `from` to the Dot `to` (the same one for a loop) through free space, from
 * centre to centre, or null when none is found. Ties are broken at random, and the costs are
 * jittered a little so that paths vary.
 */
export function route(
  obstacles: Obstacles,
  from: number,
  to: number,
  routing: Routing,
  random: Random,
): Point[] | null {
  const grid = new Grid(obstacles, [from, to], routing, random);
  const path = from === to ? grid.loop(from, random) : grid.join(from, to);
  return path && straighten(path);
}

/** Leaves out the points where a path goes on in the same direction: the same line, fewer points. */
function straighten(path: Point[]): Point[] {
  return path.filter((p, i) => {
    if (i === 0 || i === path.length - 1) {
      return true;
    }
    const [a, b] = [path[i - 1], path[i + 1]];
    return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0;
  });
}

/** What a search reached: the cost of the cheapest way to each grid point, and the point before. */
type Reached = Map<number, { cost: number; previous: number | null }>;

class Grid {
  /** Grid points per side. */
  private readonly n: number;
  private readonly step: number;
  private readonly room: number;
  /** The board coordinate of the first grid point on each axis. */
  private readonly origin: number;
  private readonly free: boolean[];
  /** What a step onto each grid point costs. */
  private readonly jitter: number[];

  constructor(
    private readonly obstacles: Obstacles,
    ends: readonly number[],
    { step, room, overflow }: Routing,
    random: Random,
  ) {
    this.step = step;
    this.room = room;
    this.origin = -overflow;
    this.n = Math.floor((obstacles.size + 2 * overflow) / step) + 1;
    const within = (cell: number, low: number, high: number) =>
      this.point(cell).every((v) => v >= low && v <= high);
    this.free = Array.from({ length: this.n * this.n }, (_, cell) =>
      within(cell, this.origin + EDGE_MARGIN, obstacles.size + overflow - EDGE_MARGIN),
    );
    const clearance = step * 0.6;
    for (const curve of obstacles.curves) {
      curve.slice(1).forEach((end, i) => this.block(curve[i], end, clearance + room));
    }
    obstacles.dots.forEach((dot, i) => {
      const keep = obstacles.dotRadius + clearance + (ends.includes(i) ? 0 : room);
      this.block(dot, dot, keep);
    });
    this.jitter = this.free.map(
      (_, cell) => (1 + random() * 0.5) * (within(cell, 0, obstacles.size) ? 1 : OFF_BOARD),
    );
  }

  /** The two Dots joined: the cheapest path from one centre to the other. */
  join(from: number, to: number): Point[] | null {
    const reached = this.search(this.ring(from), this.free);
    // Every ring point of `from` costs nothing, so the path leaves the ring at once and never
    // comes back; it ends on the cheapest ring point of `to`, so it meets no other on its way.
    const end = this.cheapest(this.ring(to), reached);
    if (end === undefined) {
      return null;
    }
    const centre = (dot: number) => this.obstacles.dots[dot];
    return [centre(from), ...this.trace(reached, end).map((c) => this.point(c)), centre(to)];
  }

  /**
   * A loop from a Dot back to itself: out to a random free point some way off, then back by
   * another way that keeps clear of the way out.
   */
  loop(dot: number, random: Random): Point[] | null {
    const ring = this.ring(dot);
    const out = this.search(ring, this.free);
    const far = [...out.entries()].filter(([, { cost }]) => cost >= 6).map(([cell]) => cell);
    if (far.length === 0) {
      return null;
    }
    const turn = far[Math.floor(random() * far.length)];
    const way = this.trace(out, turn);
    const free = [...this.free];
    way.slice(0, -1).forEach((cell) => (free[cell] = false));
    const back = this.search([turn], free);
    const home = this.cheapest(
      ring.filter((cell) => free[cell]),
      back,
    );
    if (home === undefined) {
      return null;
    }
    const centre = this.obstacles.dots[dot];
    const wayBack = this.trace(back, home).slice(1);
    return [centre, ...[...way, ...wayBack].map((c) => this.point(c)), centre];
  }

  /** The free grid points just outside a Dot that a straight line from its centre reaches. */
  private ring(dot: number): number[] {
    const centre = this.obstacles.dots[dot];
    const reach = this.obstacles.dotRadius + this.room + this.step * 2.2;
    const cells: number[] = [];
    this.around(centre, reach, (cell) => {
      if (this.free[cell] && this.clearLine(centre, this.point(cell), dot)) {
        cells.push(cell);
      }
    });
    return cells;
  }

  /** Whether the straight line from a Dot's centre to `p` keeps clear of every Curve and other Dot. */
  private clearLine(centre: Point, p: Point, dot: number): boolean {
    const { curves, dots, dotRadius } = this.obstacles;
    const crossesCurve = curves.some((curve) =>
      curve.slice(1).some((end, i) => segmentsMeet(centre, p, curve[i], end)),
    );
    const nearDot = dots.some((d, i) => i !== dot && distanceToSegment(d, centre, p) < dotRadius);
    return !crossesCurve && !nearDot;
  }

  private cheapest(cells: readonly number[], reached: Reached): number | undefined {
    return cells
      .filter((cell) => reached.has(cell))
      .sort((a, b) => reached.get(a)!.cost - reached.get(b)!.cost)[0];
  }

  /** The cheapest way from `starts` to every grid point that is free, by Dijkstra's search. */
  private search(starts: readonly number[], free: readonly boolean[]): Reached {
    const crowding = this.crowding(free);
    const reached: Reached = new Map();
    const queue = new Heap();
    starts.forEach((cell) => {
      reached.set(cell, { cost: 0, previous: null });
      queue.push(cell, 0);
    });
    const done = new Set<number>();
    for (let cell = queue.pop(); cell !== undefined; cell = queue.pop()) {
      if (done.has(cell)) {
        continue;
      }
      done.add(cell);
      const { cost } = reached.get(cell)!;
      for (const next of this.neighbours(cell)) {
        if (!free[next] || done.has(next)) {
          continue;
        }
        const total = cost + this.step * this.jitter[next] * (1 + CROWDING / crowding[next]);
        if (total < (reached.get(next)?.cost ?? Infinity)) {
          reached.set(next, { cost: total, previous: cell });
          queue.push(next, total);
        }
      }
    }
    return reached;
  }

  /** For each free grid point, how many steps away the nearest blocked one is (1 = next to it). */
  private crowding(free: readonly boolean[]): number[] {
    const distance = free.map((f) => (f ? Infinity : 0));
    let frontier = distance.flatMap((d, cell) => (d === 0 ? [cell] : []));
    for (let d = 1; frontier.length; d++) {
      const next: number[] = [];
      for (const cell of frontier) {
        for (const neighbour of this.neighbours(cell)) {
          if (distance[neighbour] === Infinity) {
            distance[neighbour] = d;
            next.push(neighbour);
          }
        }
      }
      frontier = next;
    }
    return distance.map((d) => (d === Infinity ? this.n : d));
  }

  /** The grid points from the start of a search to `cell`. */
  private trace(reached: Reached, cell: number): number[] {
    const path: number[] = [];
    for (let at: number | null = cell; at !== null; at = reached.get(at)!.previous) {
      path.unshift(at);
    }
    return path;
  }

  private neighbours(cell: number): number[] {
    const [i, j] = [cell % this.n, Math.floor(cell / this.n)];
    const result: number[] = [];
    if (i > 0) result.push(cell - 1);
    if (i < this.n - 1) result.push(cell + 1);
    if (j > 0) result.push(cell - this.n);
    if (j < this.n - 1) result.push(cell + this.n);
    return result;
  }

  private point(cell: number): Point {
    return [
      this.origin + (cell % this.n) * this.step,
      this.origin + Math.floor(cell / this.n) * this.step,
    ];
  }

  /** Blocks every grid point closer than `clearance` to the segment `a`–`b`. */
  private block(a: Point, b: Point, clearance: number): void {
    const low: Point = [Math.min(a[0], b[0]) - clearance, Math.min(a[1], b[1]) - clearance];
    const high: Point = [Math.max(a[0], b[0]) + clearance, Math.max(a[1], b[1]) + clearance];
    this.box(low, high, (cell) => {
      if (distanceToSegment(this.point(cell), a, b) < clearance) {
        this.free[cell] = false;
      }
    });
  }

  /** Calls `visit` for every grid point within `radius` of `centre`. */
  private around(centre: Point, radius: number, visit: (cell: number) => void): void {
    const low: Point = [centre[0] - radius, centre[1] - radius];
    const high: Point = [centre[0] + radius, centre[1] + radius];
    this.box(low, high, (cell) => {
      if (distance(this.point(cell), centre) <= radius) {
        visit(cell);
      }
    });
  }

  /** Calls `visit` for every grid point in the box from `low` to `high`. */
  private box(low: Point, high: Point, visit: (cell: number) => void): void {
    const index = (v: number) => (v - this.origin) / this.step;
    const lo = (v: number) => Math.max(0, Math.ceil(index(v)));
    const hi = (v: number) => Math.min(this.n - 1, Math.floor(index(v)));
    for (let j = lo(low[1]); j <= hi(high[1]); j++) {
      for (let i = lo(low[0]); i <= hi(high[0]); i++) {
        visit(j * this.n + i);
      }
    }
  }
}

/** A binary min-heap of grid points by cost. */
class Heap {
  private readonly items: { cell: number; cost: number }[] = [];

  push(cell: number, cost: number): void {
    const items = this.items;
    items.push({ cell, cost });
    for (let i = items.length - 1; i > 0;) {
      const parent = (i - 1) >> 1;
      if (items[parent].cost <= items[i].cost) {
        break;
      }
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }

  pop(): number | undefined {
    const items = this.items;
    const top = items[0];
    const last = items.pop();
    if (items.length && last) {
      items[0] = last;
      for (let i = 0; ;) {
        const [l, r] = [2 * i + 1, 2 * i + 2];
        let smallest = i;
        if (l < items.length && items[l].cost < items[smallest].cost) smallest = l;
        if (r < items.length && items[r].cost < items[smallest].cost) smallest = r;
        if (smallest === i) break;
        [items[smallest], items[i]] = [items[i], items[smallest]];
        i = smallest;
      }
    }
    return top?.cell;
  }
}

/** Shuffles a list in place (Fisher–Yates) and returns it. */
export function shuffle<T>(list: T[], random: Random): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
