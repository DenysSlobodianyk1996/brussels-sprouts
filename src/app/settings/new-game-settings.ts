import { Injectable, Signal, WritableSignal, computed, signal } from '@angular/core';

export const GAMES = ['sprouts', 'brussels'] as const;
export type Game = (typeof GAMES)[number];

export const OPPONENTS = ['friend', 'computer'] as const;
export type Opponent = (typeof OPPONENTS)[number];

export const DIFFICULTIES = ['easy', 'strong', 'perfect'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** The eight player chalks, in the order the swatch row shows them (docs/design.md §2.1). */
export const CHALKS = ['lime', 'pink', 'sky', 'lilac', 'peach', 'mint', 'lemon', 'coral'] as const;
export type Chalk = (typeof CHALKS)[number];

export type PlayerNumber = 1 | 2;

/** How many starting marks each Game allows, and its default (spec #5). */
export const STARTING_LIMITS = {
  sprouts: { min: 2, max: 6, default: 3 },
  brussels: { min: 1, max: 5, default: 2 },
} as const satisfies Record<Game, { min: number; max: number; default: number }>;

const NAME_MAX_LENGTH = 20;

const KEYS = {
  game: 'game',
  opponent: 'opponent',
  difficulty: 'difficulty',
  name1: 'player1Name',
  name2: 'player2Name',
  chalk1: 'player1Colour',
  chalk2: 'player2Colour',
  dots: 'startingDots',
  crosses: 'startingCrosses',
} as const;

/**
 * The New game choices, each remembered under its own localStorage key. Every read validates and
 * falls back to the default when the value is missing or unreadable; the two chalks are never equal.
 */
@Injectable({ providedIn: 'root' })
export class NewGameSettings {
  private readonly _game = signal(readOneOf<Game>(KEYS.game, GAMES, 'sprouts'));
  private readonly _opponent = signal(readOneOf<Opponent>(KEYS.opponent, OPPONENTS, 'computer'));
  private readonly _difficulty = signal(
    readOneOf<Difficulty>(KEYS.difficulty, DIFFICULTIES, 'strong'),
  );
  private readonly _name1 = signal(readName(KEYS.name1));
  private readonly _name2 = signal(readName(KEYS.name2));
  private readonly _chalk1: WritableSignal<Chalk>;
  private readonly _chalk2: WritableSignal<Chalk>;
  private readonly _dots = signal(readCount(KEYS.dots, STARTING_LIMITS.sprouts));
  private readonly _crosses = signal(readCount(KEYS.crosses, STARTING_LIMITS.brussels));

  readonly game = this._game.asReadonly();
  readonly opponent = this._opponent.asReadonly();
  readonly difficulty = this._difficulty.asReadonly();
  readonly name1 = this._name1.asReadonly();
  readonly name2 = this._name2.asReadonly();
  readonly chalk1: Signal<Chalk>;
  readonly chalk2: Signal<Chalk>;

  /** Starting dots (Sprouts) or starting crosses (Brussels Sprouts), for the chosen Game. */
  readonly starting = computed(() => (this._game() === 'sprouts' ? this._dots() : this._crosses()));
  readonly startingLimits = computed(() => STARTING_LIMITS[this._game()]);

  constructor() {
    const chalk1 = readOneOf<Chalk>(KEYS.chalk1, CHALKS, 'lime');
    const stored2 = readOneOf<Chalk | null>(KEYS.chalk2, CHALKS, null);
    const fallback2: Chalk = chalk1 === 'pink' ? 'lime' : 'pink';
    this._chalk1 = signal(chalk1);
    this._chalk2 = signal(stored2 && stored2 !== chalk1 ? stored2 : fallback2);
    this.chalk1 = this._chalk1.asReadonly();
    this.chalk2 = this._chalk2.asReadonly();
  }

  setGame(game: Game): void {
    this._game.set(game);
    write(KEYS.game, game);
  }

  setOpponent(opponent: Opponent): void {
    this._opponent.set(opponent);
    write(KEYS.opponent, opponent);
  }

  setDifficulty(difficulty: Difficulty): void {
    this._difficulty.set(difficulty);
    write(KEYS.difficulty, difficulty);
  }

  setName(player: PlayerNumber, name: string): void {
    const value = name.slice(0, NAME_MAX_LENGTH);
    (player === 1 ? this._name1 : this._name2).set(value);
    write(player === 1 ? KEYS.name1 : KEYS.name2, value);
  }

  /**
   * Gives a player a chalk. The other player's chalk can't be taken, except against the Computer,
   * where player 2's chalk is hidden: then the two players swap, so they still never match.
   */
  setChalk(player: PlayerNumber, chalk: Chalk): void {
    const [mine, theirs] =
      player === 1 ? [this._chalk1, this._chalk2] : [this._chalk2, this._chalk1];
    if (chalk === theirs()) {
      if (this._opponent() === 'friend') {
        return;
      }
      theirs.set(mine());
    }
    mine.set(chalk);
    write(KEYS.chalk1, this._chalk1());
    write(KEYS.chalk2, this._chalk2());
  }

  /** Moves the starting dots or crosses of the chosen Game by `step`, staying within its limits. */
  changeStarting(step: number): void {
    const limits = this.startingLimits();
    const next = Math.min(limits.max, Math.max(limits.min, this.starting() + step));
    if (this._game() === 'sprouts') {
      this._dots.set(next);
      write(KEYS.dots, String(next));
    } else {
      this._crosses.set(next);
      write(KEYS.crosses, String(next));
    }
  }
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage unavailable (private mode, quota): the choice lasts for this visit only.
  }
}

function readOneOf<T>(key: string, allowed: readonly string[], fallback: T): T {
  const value = read(key);
  return value !== null && allowed.includes(value) ? (value as T) : fallback;
}

function readName(key: string): string {
  return (read(key) ?? '').slice(0, NAME_MAX_LENGTH);
}

function readCount(key: string, limits: { min: number; max: number; default: number }): number {
  const raw = read(key);
  const value = raw !== null && /^\d+$/.test(raw) ? Number(raw) : NaN;
  return value >= limits.min && value <= limits.max ? value : limits.default;
}
