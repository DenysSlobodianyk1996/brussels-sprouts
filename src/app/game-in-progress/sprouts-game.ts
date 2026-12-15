import { Injectable, InjectionToken, inject, signal } from '@angular/core';

import { Board, Move, PlayerIndex, play, startSprouts } from '../engine/sprouts';
import { GameBeingPlayed } from './game-being-played';

/** C1: who moves first, chosen at random when a game starts. Tests inject a fixed toss. */
export const COIN_TOSS = new InjectionToken<() => PlayerIndex>('coin toss', {
  providedIn: 'root',
  factory: () => () => (Math.random() < 0.5 ? 0 : 1),
});

/** The Sprouts game on the Game screen: its board, starting from the coin toss. */
@Injectable()
export class SproutsGame {
  private readonly _board = signal<Board>(
    startSprouts(inject(GameBeingPlayed).starting(), inject(COIN_TOSS)()),
  );

  readonly board = this._board.asReadonly();

  /** Plays a Move the engine accepts; the caller checks it first. */
  play(move: Move): void {
    this._board.update((board) => play(board, move));
  }
}
