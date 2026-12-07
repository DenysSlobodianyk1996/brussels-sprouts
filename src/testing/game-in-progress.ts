import {
  GAME_IN_PROGRESS_KEY,
  GameInProgressRecord,
} from '../app/game-in-progress/game-in-progress';

/** A Sprouts game between two friends, four moves in. */
export const OLENA_VS_TARAS: GameInProgressRecord = {
  game: 'sprouts',
  player1: { name: 'Olena', chalk: 'lime' },
  player2: { name: 'Taras', chalk: 'pink' },
  starting: 3,
  moves: 4,
  board: null,
};

/**
 * Saves a game in progress the way the Game feature will, before the app is booted. The shell
 * itself never creates one.
 */
export function seedGameInProgress(record: GameInProgressRecord = OLENA_VS_TARAS): void {
  localStorage.setItem(GAME_IN_PROGRESS_KEY, JSON.stringify(record));
}

/** Stores raw text where the game in progress lives, e.g. a broken or outdated record. */
export function seedRawGameInProgress(raw: string): void {
  localStorage.setItem(GAME_IN_PROGRESS_KEY, raw);
}
