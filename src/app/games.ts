/** The two Games the app offers (GLOSSARY.md). Sprouts is the default. */
export type GameId = 'sprouts' | 'brussels';

export const GAMES: readonly GameId[] = ['sprouts', 'brussels'];

export const DEFAULT_GAME: GameId = 'sprouts';

/** Reads a Game from untrusted input (a URL, storage), falling back to the default. */
export function toGame(value: unknown): GameId {
  return GAMES.includes(value as GameId) ? (value as GameId) : DEFAULT_GAME;
}
