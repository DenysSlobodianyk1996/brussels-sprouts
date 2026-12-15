import { Injectable, InjectionToken, computed, inject, signal } from '@angular/core';

import {
  Board,
  Move,
  PlayerIndex,
  play,
  readSprouts,
  saveSprouts,
  snapshot,
  startSprouts,
  winner,
} from '../engine/sprouts';
import { GameHistory, HistoryPlayer } from '../history/game-history';
import { Difficulty, Game, NewGameSettings } from '../settings/new-game-settings';
import { GameBeingPlayed, PlayerShown } from './game-being-played';
import { GameInProgress, GameInProgressRecord } from './game-in-progress';

/** C1: who moves first, chosen at random when a game starts. Tests inject a fixed toss. */
export const COIN_TOSS = new InjectionToken<() => PlayerIndex>('coin toss', {
  providedIn: 'root',
  factory: () => () => (Math.random() < 0.5 ? 0 : 1),
});

/** What a game is played with, fixed when it starts. */
export interface GameSetup {
  readonly game: Game;
  readonly players: readonly [PlayerShown, PlayerShown];
  readonly vsComputer: boolean;
  /** The Computer's Difficulty in Sprouts, else null. */
  readonly difficulty: Difficulty | null;
  /** Starting Dots (Sprouts) or Crosses (Brussels Sprouts). */
  readonly starting: number;
}

/**
 * The Sprouts game on the Game screen: the saved game in progress when there is one (Resume), else
 * a new board from the New game settings and the coin toss. It is saved after every Move. When the
 * player to move has none left (C5) the game is over: it goes into History and the game in progress
 * is cleared. Its setup stays, for the result sheet and a Rematch.
 */
@Injectable()
export class SproutsGame {
  private readonly history = inject(GameHistory);
  private readonly inProgress = inject(GameInProgress);
  private readonly saved = this.inProgress.record();
  private readonly settings = inject(NewGameSettings);
  private readonly coinToss = inject(COIN_TOSS);

  /** The Game and players as the screen shows them, fixed for the whole game. */
  readonly setup: GameSetup = pin(inject(GameBeingPlayed));

  /** The game around the board as it is saved: players, Game and starting Dots. */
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
      startSprouts(this.game.starting, this.coinToss()),
  );

  readonly board = this._board.asReadonly();

  /** The winner once the game is over (C5), else null. */
  readonly winner = computed(() => winner(this._board()));

  /**
   * Plays a Move the engine accepts; the caller checks it first. The game is then saved, or, when
   * it is over, recorded in History.
   */
  play(move: Move): void {
    const board = play(this._board(), move);
    this._board.set(board);
    const won = winner(board);
    if (won !== null) {
      this.finish(board, won);
      return;
    }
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

  /** A new game with the same setup and a fresh coin toss. */
  rematch(): void {
    this._board.set(startSprouts(this.game.starting, this.coinToss()));
  }

  private finish(board: Board, won: PlayerIndex): void {
    const { game, players, difficulty, starting } = this.setup;
    const historyPlayer = ({ name, chalk }: PlayerShown): HistoryPlayer =>
      chalk === null ? { kind: 'computer', difficulty } : { kind: 'person', name, chalk };
    this.history.add({
      players: [historyPlayer(players[0]), historyPlayer(players[1])],
      game,
      starting,
      moves: board.moves,
      startedBy: board.firstPlayer,
      winner: won,
      finishedAt: new Date().toISOString(),
      board: snapshot(board),
    });
    this.inProgress.clear();
  }
}

function pin(playing: GameBeingPlayed): GameSetup {
  return {
    game: playing.game(),
    players: playing.players(),
    vsComputer: playing.vsComputer(),
    difficulty: playing.difficulty(),
    starting: playing.starting(),
  };
}
