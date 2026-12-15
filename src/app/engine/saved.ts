/** Checks for reading a saved board back from plain JSON. Pure TypeScript, no Angular (ADR-0003). */

import { Point } from './geometry';
import { Curve, PlayerIndex, other } from './rules';

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isPlayer(value: unknown): value is PlayerIndex {
  return value === 0 || value === 1;
}

export function isCoordinate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isPoint(value: unknown): value is Point {
  return Array.isArray(value) && value.length === 2 && value.every(isCoordinate);
}

function isCurve(value: unknown): value is Curve {
  const points = isObject(value) ? value['points'] : null;
  return (
    isObject(value) &&
    isPlayer(value['player']) &&
    Array.isArray(points) &&
    points.length >= 2 &&
    points.every(isPoint)
  );
}

/** Saved Curves, copied, when they are well formed and drawn in turn from the first player. */
export function readCurves(value: unknown, firstPlayer: PlayerIndex): Curve[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const inTurn = value.every(
    (curve, i) =>
      isCurve(curve) && curve.player === (i % 2 === 0 ? firstPlayer : other(firstPlayer)),
  );
  return inTurn
    ? value.map(({ player, points }: Curve) => ({
        player,
        points: points.map(([x, y]) => [x, y] as const),
      }))
    : null;
}

/** Whose Move it is after `moves` Moves from the first player. */
export function turnAfter(moves: number, firstPlayer: PlayerIndex): PlayerIndex {
  return moves % 2 === 0 ? firstPlayer : other(firstPlayer);
}
