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
