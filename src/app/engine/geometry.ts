/** Plane geometry for the engine, in board units. Pure TypeScript, no Angular (ADR-0003). */

export type Point = readonly [number, number];

const EPSILON = 1e-9;

export function distance([ax, ay]: Point, [bx, by]: Point): number {
  return Math.hypot(bx - ax, by - ay);
}

export function samePoint(a: Point, b: Point): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

/** The shortest distance from point `p` to the segment `a`–`b`. */
export function distanceToSegment(p: Point, a: Point, b: Point): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const lengthSquared = dx * dx + dy * dy;
  const t =
    lengthSquared === 0
      ? 0
      : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lengthSquared));
  return distance(p, [a[0] + t * dx, a[1] + t * dy]);
}

/**
 * Whether segments `a`–`b` and `c`–`d` meet, touching included. Two segments that share an end
 * point meet there by design (curves ending on the same Dot), so that alone does not count; they
 * still meet if they run along each other from it.
 */
export function segmentsMeet(a: Point, b: Point, c: Point, d: Point): boolean {
  const shared = sharedEnd(a, b, c, d);
  if (shared) {
    const [p, q, s] = shared;
    return (
      orientation(s, p, q) === 0 &&
      (p[0] - s[0]) * (q[0] - s[0]) + (p[1] - s[1]) * (q[1] - s[1]) > 0
    );
  }
  const o1 = orientation(a, b, c);
  const o2 = orientation(a, b, d);
  const o3 = orientation(c, d, a);
  const o4 = orientation(c, d, b);
  if (o1 * o2 < 0 && o3 * o4 < 0) {
    return true;
  }
  return (
    (o1 === 0 && onSegment(c, a, b)) ||
    (o2 === 0 && onSegment(d, a, b)) ||
    (o3 === 0 && onSegment(a, c, d)) ||
    (o4 === 0 && onSegment(b, c, d))
  );
}

/** When the segments share an end: [the other end of the first, the other end of the second, the shared end]. */
function sharedEnd(a: Point, b: Point, c: Point, d: Point): [Point, Point, Point] | null {
  if (samePoint(a, c)) return [b, d, a];
  if (samePoint(a, d)) return [b, c, a];
  if (samePoint(b, c)) return [a, d, b];
  if (samePoint(b, d)) return [a, c, b];
  return null;
}

/** -1, 0 or 1: which side of the line `a`–`b` the point `c` lies on. */
function orientation(a: Point, b: Point, c: Point): number {
  const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  return Math.abs(cross) < EPSILON ? 0 : Math.sign(cross);
}

/** Whether `p`, known to lie on the line `a`–`b`, lies within the segment. */
function onSegment(p: Point, a: Point, b: Point): boolean {
  return (
    Math.min(a[0], b[0]) - EPSILON <= p[0] &&
    p[0] <= Math.max(a[0], b[0]) + EPSILON &&
    Math.min(a[1], b[1]) - EPSILON <= p[1] &&
    p[1] <= Math.max(a[1], b[1]) + EPSILON
  );
}

/** A board coordinate rounded to hundredths, so saved boards stay small and exact. */
export function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** A polyline's segments, in order. */
export function segmentsOf(points: readonly Point[]): (readonly [Point, Point])[] {
  return points.slice(1).map((end, i) => [points[i], end] as const);
}

/** Whether any of `segments` meets any of `others` (touching counts). */
export function meetsAny(
  segments: readonly (readonly [Point, Point])[],
  others: readonly (readonly [Point, Point])[],
): boolean {
  return segments.some(([a, b]) => others.some(([c, d]) => segmentsMeet(a, b, c, d)));
}

/** Whether a polyline crosses or touches itself. */
export function crossesItself(points: readonly Point[]): boolean {
  const segments = segmentsOf(points);
  return segments.some(([a, b], i) =>
    segments.slice(i + 1).some(([c, d]) => segmentsMeet(a, b, c, d)),
  );
}

/**
 * The point halfway along a polyline, the polyline with that point added as a vertex, and the
 * index of that vertex in it.
 */
export function insertMidpoint(points: readonly Point[]): {
  point: Point;
  points: Point[];
  index: number;
} {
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
      if (samePoint(point, before[before.length - 1])) {
        return { point, points: [...before, ...rest], index: i };
      }
      if (samePoint(point, rest[0])) {
        return { point, points: [...before, ...rest], index: i + 1 };
      }
      return { point, points: [...before, point, ...rest], index: i + 1 };
    }
    remaining -= lengths[i];
  }
  throw new Error('A curve needs at least two points');
}

/**
 * How far a ray from `origin` along the unit vector `direction` goes before it meets the segment
 * `a`–`b`, or null when it never does.
 */
export function rayHit(origin: Point, direction: Point, a: Point, b: Point): number | null {
  const [ox, oy] = origin;
  const [dx, dy] = direction;
  const [ex, ey] = [b[0] - a[0], b[1] - a[1]];
  const denominator = dx * ey - dy * ex;
  const [wx, wy] = [a[0] - ox, a[1] - oy];
  if (Math.abs(denominator) < EPSILON) {
    return null; // parallel
  }
  const t = (wx * ey - wy * ex) / denominator;
  const s = (wx * dy - wy * dx) / denominator;
  return t >= 0 && s >= -EPSILON && s <= 1 + EPSILON ? t : null;
}
