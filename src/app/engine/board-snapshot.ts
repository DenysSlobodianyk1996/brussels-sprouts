/**
 * A finished board in a serialisable (plain JSON) form, owned by the engine: what History stores
 * so it can draw a game's final board later. Pure TypeScript, no Angular (ADR-0003).
 *
 * Coordinates are in board units inside a `width` x `height` box; the renderer scales them to fit.
 * - `marks`: every Dot (Sprouts) or Cross (Brussels Sprouts) on the board, starting and added ones.
 *   A Cross's arms point along `angle` degrees and `angle + 90` (0 when left out).
 * - `curves`: every Curve in move order, as a polyline, with the index (0 or 1) of the player who
 *   drew it, matching `HistoryEntry.players`.
 */
export interface BoardSnapshot {
  readonly width: number;
  readonly height: number;
  readonly marks: readonly BoardMark[];
  readonly curves: readonly BoardCurve[];
}

export interface BoardMark {
  readonly x: number;
  readonly y: number;
  readonly angle?: number;
}

export interface BoardCurve {
  readonly player: 0 | 1;
  readonly points: readonly (readonly [number, number])[];
}

/** Whether a parsed JSON value is a well-formed BoardSnapshot. */
export function isBoardSnapshot(value: unknown): value is BoardSnapshot {
  if (!isRecord(value)) {
    return false;
  }
  const { width, height, marks, curves } = value;
  return (
    isPositive(width) &&
    isPositive(height) &&
    Array.isArray(marks) &&
    marks.every(isMark) &&
    Array.isArray(curves) &&
    curves.every(isCurve)
  );
}

function isMark(value: unknown): value is BoardMark {
  return (
    isRecord(value) &&
    isFiniteNumber(value['x']) &&
    isFiniteNumber(value['y']) &&
    (value['angle'] === undefined || isFiniteNumber(value['angle']))
  );
}

function isCurve(value: unknown): value is BoardCurve {
  return (
    isRecord(value) &&
    (value['player'] === 0 || value['player'] === 1) &&
    Array.isArray(value['points']) &&
    value['points'].length >= 2 &&
    value['points'].every(
      (point: unknown) =>
        Array.isArray(point) &&
        point.length === 2 &&
        isFiniteNumber(point[0]) &&
        isFiniteNumber(point[1]),
    )
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isPositive(value: unknown): value is number {
  return isFiniteNumber(value) && value > 0;
}
