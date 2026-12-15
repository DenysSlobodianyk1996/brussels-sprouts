/**
 * The Region model of a Sprouts position, as the Computer plans on it (A2, ADR-0004), and a search
 * of its game tree. A position is its Regions; each Region is the walks round the pieces of the
 * drawing that face it, each walk the Dots it passes in order, once per corner. Dots without Lives
 * and Regions where no Move is left are dropped: they can't change the game. Pure TypeScript, no
 * Angular (ADR-0003).
 *
 * This is the classic representation of Applegate, Jacobson and Sleator ("Computer analysis of
 * Sprouts", 1991): a Move inside a Region either joins two Dots on one walk, which splits the
 * Region in two and lets every other walk of it fall on either side, or joins Dots on two walks,
 * which merges them into one.
 */

import { Board, boundariesOf } from './sprouts';

/** A walk round a piece of the drawing: Dots in order, once per corner, cyclic. */
type Walk = readonly number[];
type Region = readonly Walk[];

export interface Position {
  readonly regions: readonly Region[];
  /** The Lives of every Dot, by its index on the board; a new Dot takes the next index. */
  readonly lives: readonly number[];
}

/** A Move on the Region model: the Dots it joins (the same one for a loop) and what it leads to. */
export interface Option {
  readonly from: number;
  readonly to: number;
  readonly position: Position;
  /**
   * For a Move that splits its Region: a Dot of each other piece of the drawing that faces the
   * Region, by the side of the Curve it ends up on.
   */
  readonly sides?: readonly [readonly number[], readonly number[]];
}

/** The Region model of a board. */
export function positionOf(board: Board): Position {
  return simplified(
    boundariesOf(board),
    board.dots.map(({ lives }) => lives),
  );
}

/**
 * Every Move on the Region model, each leading to a different position (`labelled` tells them
 * apart): in which Region, between which corners of which walks, with which walks on which side.
 */
export function options(position: Position): Option[] {
  const { regions, lives } = position;
  const x = lives.length;
  const found = new Map<string, Option>();
  const add = (
    from: number,
    to: number,
    r: number,
    replacement: Walk[][],
    sides?: [number[], number[]],
  ) => {
    const next = [...lives, 1];
    next[from] -= from === to ? 2 : 1;
    if (from !== to) {
      next[to] -= 1;
    }
    const rest = regions.filter((_, i) => i !== r);
    const result = simplified([...rest, ...replacement], next);
    const key = labelled(result);
    if (!found.has(key)) {
      found.set(key, { from, to, position: result, sides });
    }
  };
  regions.forEach((region, r) => {
    region.forEach((walk, w) => {
      const others = region.filter((_, k) => k !== w);
      walk.forEach((u, i) => {
        if (lives[u] === 0) {
          return;
        }
        // Two corners of the same walk: the Region splits in two.
        for (let j = i; j < walk.length; j++) {
          const v = walk[j];
          if (u === v ? lives[u] < 2 : lives[v] < 1) {
            continue;
          }
          const [inside, outside] = split(walk, i, j, x, lives);
          for (let mask = 0; mask < 1 << others.length; mask++) {
            const side = (bit: boolean) => others.filter((_, k) => ((mask >> k) & 1) === +bit);
            const dots = (walks: Walk[]) => walks.map((w) => w[0]);
            add(
              u,
              v,
              r,
              [
                [inside, ...side(true)],
                [outside, ...side(false)],
              ],
              [dots(side(true)), dots(side(false))],
            );
          }
        }
        // A corner of another walk: the two walks become one.
        region.forEach((other, w2) => {
          if (w2 <= w) {
            return;
          }
          other.forEach((v, j) => {
            if (lives[v] === 0) {
              return;
            }
            const merged = [...around(walk, i, lives), x, ...around(other, j, lives), x];
            add(u, v, r, [[merged, ...region.filter((_, k) => k !== w && k !== w2)]]);
          });
        });
      });
    });
  });
  return [...found.values()];
}

/** The walk turned to start at corner `i`. */
function rotated<T>(walk: readonly T[], i: number): T[] {
  return [...walk.slice(i), ...walk.slice(0, i)];
}

/** A Dot with three Lives has no Curve yet: its walk is the Dot alone, with no way round. */
function lone(walk: Walk, lives: readonly number[]): boolean {
  return walk.length === 1 && lives[walk[0]] === 3;
}

/** The walk from corner `i` all the way round and back to it (a lone Dot: just the Dot). */
function around(walk: Walk, i: number, lives: readonly number[]): number[] {
  return lone(walk, lives) ? [walk[i]] : [...rotated(walk, i), walk[i]];
}

/** The two walks a Curve from corner `i` to corner `j` of one walk leaves, through the new Dot `x`. */
function split(
  walk: Walk,
  i: number,
  j: number,
  x: number,
  lives: readonly number[],
): [Walk, Walk] {
  const turned = rotated(walk, i);
  const k = j - i;
  if (k === 0) {
    return [
      [walk[i], x],
      [...around(walk, i, lives), x],
    ];
  }
  return [
    [...turned.slice(0, k + 1), x],
    [...turned.slice(k), turned[0], x],
  ];
}

/** Drops Dots without Lives, empty walks and Regions where no Move is left. */
function simplified(regions: readonly (readonly Walk[])[], lives: readonly number[]): Position {
  const kept = regions
    .map((region) => region.map((walk) => walk.filter((v) => lives[v] > 0)).filter((w) => w.length))
    .filter((region) => {
      const dots = new Set(region.flat());
      return dots.size >= 2 || [...dots].some((v) => lives[v] >= 2);
    });
  return { regions: kept, lives };
}

/**
 * The position written out with every Dot by its index and Lives: equal for the same Regions,
 * walks and Dots, whatever order they come in.
 */
export function labelled({ regions, lives }: Position): string {
  const walk = (w: Walk) => least(w.map((v) => `${v}:${lives[v]}`)).join(',');
  return regions
    .map((region) => region.map(walk).sort().join('|'))
    .sort()
    .join('/');
}

/**
 * The position written out with Dots unnamed: the same for positions that differ only in which Dot
 * is which, so the search treats them once. A Dot seen at one corner only is written as its Lives;
 * one seen at two corners gets a letter, so the key still says where it is shared.
 */
export function unlabelled({ regions, lives }: Position): string {
  const corners = new Map<number, number>();
  regions.flat(2).forEach((v) => corners.set(v, (corners.get(v) ?? 0) + 1));
  const shared = (v: number) => corners.get(v)! > 1;
  // First an order that ignores which shared Dot is which, then letters in that order.
  const rough = (w: Walk) => {
    const tokens = w.map((v) => (shared(v) ? 's' : String(lives[v])));
    const start = leastRotation(tokens);
    return { walk: rotated(w, start), text: rotated(tokens, start).join('') };
  };
  const ordered = regions
    .map((region) => {
      const walks = region.map(rough).sort((a, b) => compare(a.text, b.text));
      return { walks, text: walks.map((w) => w.text).join('|') };
    })
    .sort((a, b) => compare(a.text, b.text));
  const letters = new Map<number, string>();
  const name = (v: number) => {
    if (!shared(v)) {
      return String(lives[v]);
    }
    if (!letters.has(v)) {
      letters.set(v, String.fromCharCode(97 + letters.size));
    }
    return letters.get(v)!;
  };
  return ordered
    .map((region) => region.walks.map((w) => w.walk.map(name).join('')).join('|'))
    .join('/');
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** The rotation of a cyclic list that reads least. */
function least(tokens: readonly string[]): string[] {
  return rotated(tokens, leastRotation(tokens));
}

function leastRotation(tokens: readonly string[]): number {
  let best = 0;
  let bestText = tokens.join(' ');
  for (let i = 1; i < tokens.length; i++) {
    const text = [...tokens.slice(i), ...tokens.slice(0, i)].join(' ');
    if (text < bestText) {
      best = i;
      bestText = text;
    }
  }
  return best;
}

/** The search ran past its deadline. */
export class OutOfTime extends Error {
  constructor() {
    super('Out of time');
  }
}

/**
 * Searches Sprouts positions to the end (normal play: who can't move loses), remembering every
 * position it has solved.
 */
export class Solver {
  private readonly solved = new Map<string, boolean>();
  private visits = 0;

  /**
   * Whether the player to move wins. With a deadline, throws OutOfTime once `now()` passes it;
   * what it solved by then is kept for the next search.
   */
  wins(position: Position, deadline = Infinity, now: () => number = () => 0): boolean {
    if (this.solved.size > 1_000_000) {
      this.solved.clear();
    }
    const search = (p: Position): boolean => {
      const key = unlabelled(p);
      const known = this.solved.get(key);
      if (known !== undefined) {
        return known;
      }
      if (++this.visits % 256 === 0 && now() > deadline) {
        throw new OutOfTime();
      }
      const win = options(p).some((option) => !search(option.position));
      this.solved.set(key, win);
      return win;
    };
    return search(position);
  }
}
