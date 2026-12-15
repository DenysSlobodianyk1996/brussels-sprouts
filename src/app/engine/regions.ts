/**
 * The Region model (ADR-0004): which Regions a drawing splits the board into, and which marks face
 * each. Derived from the geometry, never stored. Pure TypeScript, no Angular (ADR-0003).
 */

import { Point } from './geometry';

/** A line of the drawing between two marks (the same one for a loop), as a polyline from `from` to `to`. */
export interface Edge {
  readonly from: number;
  readonly to: number;
  readonly points: readonly Point[];
}

/** Areas smaller than this (in square board units) are a boundary traced on both sides, not a face. */
const AREA_EPSILON = 1e-6;

interface HalfEdge {
  readonly origin: number;
  readonly points: readonly Point[];
  readonly angle: number;
}

interface Cycle {
  /** The marks on this boundary, in the order its walk passes them (a mark once per corner). */
  readonly marks: number[];
  readonly polygon: Point[];
  readonly area: number;
  readonly component: number;
}

/**
 * The Regions of a planar drawing: for each one, the marks on its boundary or inside it, ascending.
 * `marks` are the marks' positions; `edges` must not cross (C2).
 */
export function regions(marks: readonly Point[], edges: readonly Edge[]): number[][] {
  return faces(marks, edges).map((walks) => [...new Set(walks.flat())].sort((a, b) => a - b));
}

/**
 * The Regions of a planar drawing with their boundaries: for each Region, one walk round each
 * connected piece of the drawing that faces it (a lone mark is a walk of its own), listing the
 * marks in the order the walk passes them, once per corner, with the Region always on the same
 * side. `edges` must not cross (C2).
 */
export function faces(marks: readonly Point[], edges: readonly Edge[]): number[][][] {
  const halves: HalfEdge[] = edges.flatMap(({ from, to, points }) => {
    const back = [...points].reverse();
    return [
      { origin: from, points, angle: leaving(points) },
      { origin: to, points: back, angle: leaving(back) },
    ];
  });
  const twin = (h: number) => h ^ 1;
  const outgoing = marks.map(() => [] as number[]);
  halves.forEach((h, i) => outgoing[h.origin].push(i));
  outgoing.forEach((list) => list.sort((a, b) => halves[a].angle - halves[b].angle));
  /** The half-edge after `h` round its face: the next turn at its end, keeping the face on one side. */
  const next = (h: number) => {
    const list = outgoing[halves[twin(h)].origin];
    const at = list.indexOf(twin(h));
    return list[(at - 1 + list.length) % list.length];
  };

  const component = connectedComponents(marks.length, edges);
  const seen = new Set<number>();
  const cycles: Cycle[] = [];
  halves.forEach((_, start) => {
    if (seen.has(start)) {
      return;
    }
    const cycleMarks: number[] = [];
    const polygon: Point[] = [];
    for (let h = start; !seen.has(h); h = next(h)) {
      seen.add(h);
      cycleMarks.push(halves[h].origin);
      polygon.push(...halves[h].points.slice(0, -1));
    }
    cycles.push({
      marks: cycleMarks,
      polygon,
      area: signedArea(polygon),
      component: component[halves[start].origin],
    });
  });

  // Each bounded face is traced once with a positive area; every connected piece of the drawing
  // (and every lone mark) also has an outer boundary, which faces the Region it lies in.
  const bounded = cycles.filter((cycle) => cycle.area > AREA_EPSILON);
  const result = [...bounded.map((face) => [face.marks]), [] as number[][]];
  const placed = new Set<number>();
  marks.forEach((mark, i) => {
    const piece = component[i];
    if (placed.has(piece)) {
      return;
    }
    placed.add(piece);
    const outer = cycles.find((c) => c.component === piece && c.area <= AREA_EPSILON);
    const around = bounded
      .map((face, f) => ({ face, f }))
      .filter(({ face }) => face.component !== piece && contains(face.polygon, mark))
      .sort((a, b) => a.face.area - b.face.area)[0];
    result[around ? around.f : bounded.length].push(outer?.marks ?? [i]);
  });
  return result;
}

/** The direction a polyline leaves its first point in, in radians. */
function leaving(points: readonly Point[]): number {
  const [[ax, ay], [bx, by]] = points;
  return Math.atan2(by - ay, bx - ax);
}

/** For each mark, the index of the connected piece of the drawing it belongs to. */
function connectedComponents(count: number, edges: readonly Edge[]): number[] {
  const parent = Array.from({ length: count }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (const { from, to } of edges) {
    parent[find(from)] = find(to);
  }
  return parent.map((_, i) => find(i));
}

function signedArea(polygon: readonly Point[]): number {
  let sum = 0;
  polygon.forEach(([x, y], i) => {
    const [nx, ny] = polygon[(i + 1) % polygon.length];
    sum += x * ny - nx * y;
  });
  return sum / 2;
}

/** Even-odd test: whether `point` (not on the boundary) lies inside the polygon. */
function contains(polygon: readonly Point[], [x, y]: Point): boolean {
  let inside = false;
  polygon.forEach(([ax, ay], i) => {
    const [bx, by] = polygon[(i + 1) % polygon.length];
    if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) {
      inside = !inside;
    }
  });
  return inside;
}
