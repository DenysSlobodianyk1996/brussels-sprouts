import { Injectable, InjectionToken, inject, signal } from '@angular/core';

import {
  Board,
  Move,
  PlayerIndex,
  play,
  readSprouts,
  saveSprouts,
  startSprouts,
} from '../engine/sprouts';
import { NewGameSettings } from '../settings/new-game-settings';
import { GameInProgress, GameInProgressRecord } from './game-in-progress';

/** C1: who moves first, chosen at random when a game starts. Tests inject a fixed toss. */
export const COIN_TOSS = new InjectionToken<() => PlayerIndex>('coin toss', {
  providedIn: 'root',
  factory: () => () => (Math.random() < 0.5 ? 0 : 1),
});

/**
 * The Sprouts game on the Game screen: the saved game in progress when there is one (Resume), else
 * a new board from the New game settings and the coin toss. It is saved after every Move.
 */
@Injectable()
export class SproutsGame {
  private readonly inProgress = inject(GameInProgress);
  private readonly saved = this.inProgress.record();
  private readonly settings = inject(NewGameSettings);

  /** The game around the board: players, Game and starting Dots, fixed for the whole game. */
  private readonly game: Omit<GameInProgressRecord, 'moves' | 'board'> = this.saved ?? {
    game: 'sprouts',
    player1: { name: this.settings.name1(), chalk: this.settings.chalk1() },
    player2:
      this.settings.opponent() === 'computer'
        ? { computer: this.settings.difficulty() }
        : { name: this.settings.name2(), chalk: this.settings.chalk2() },
    starting: this.settings.starting(),
  };

  private readonly _board = signal<Board>(
    (this.saved && readSprouts(this.saved.board)) ??
      startSprouts(this.game.starting, inject(COIN_TOSS)()),
  );

  readonly board = this._board.asReadonly();

  /** Plays a Move the engine accepts, and saves the game; the caller checks the Move first. */
  play(move: Move): void {
    const board = play(this._board(), move);
    this._board.set(board);
    const { game, player1, player2, starting } = this.game;
    this.inProgress.save({
      game,
      player1,
      player2,
      starting,
      moves: board.moves,
      board: saveSprouts(board),
    });
  }
}
