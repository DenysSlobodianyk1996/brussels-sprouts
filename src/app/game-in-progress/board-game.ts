import { Injectable, InjectionToken, computed, inject, signal } from '@angular/core';

import { RULES } from '../engine/games';
import { Move, PlayerIndex, Position, Rules } from '../engine/rules';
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
 * The game on the Game screen, Sprouts or Brussels Sprouts: the saved game in progress when there is
 * one (Resume), else a new board from the New game settings and the coin toss. It is saved after
 * every Move. When the player to move has none left (C5) the game is over: it goes into History and
 * the game in progress is cleared. Its setup stays, for the result sheet and a Rematch.
 */
@Injectable()
export class BoardGame {
  private readonly history = inject(GameHistory);
  private readonly inProgress = inject(GameInProgress);
  private readonly saved = this.inProgress.record();
  private readonly settings = inject(NewGameSettings);
  private readonly coinToss = inject(COIN_TOSS);

  /** The Game and players as the screen shows them, fixed for the whole game. */
  readonly setup: GameSetup = pin(inject(GameBeingPlayed));

  /** The game around the board as it is saved: players, Game and starting marks. */
  private readonly game: Omit<GameInProgressRecord, 'moves' | 'board'> = this.saved ?? {
    game: this.setup.game,
    player1: { name: this.settings.name1(), chalk: this.settings.chalk1() },
    player2:
      this.settings.opponent() === 'computer'
        ? { computer: this.setup.difficulty }
        : { name: this.settings.name2(), chalk: this.settings.chalk2() },
    starting: this.settings.starting(),
  };

  /** The engine of the Game being played. */
  readonly rules: Rules = RULES[this.game.game];

  private readonly _board = signal<Position>(
    (this.saved && this.rules.read(this.saved.board)) ??
      this.rules.start(this.game.starting, this.coinToss()),
  );

  readonly board = this._board.asReadonly();

  /** The winner once the game is over (C5), else null. */
  readonly winner = computed(() => this.rules.winner(this._board()));

  /**
   * Plays a Move the engine accepts; the caller checks it first. The game is then saved, or, when
   * it is over, recorded in History.
   */
  play(move: Move): void {
    const board = this.rules.play(this._board(), move);
    this._board.set(board);
    const won = this.rules.winner(board);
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
      board: this.rules.save(board),
    });
  }

  /** A new game with the same setup and a fresh coin toss. */
  rematch(): void {
    this._board.set(this.rules.start(this.game.starting, this.coinToss()));
  }

  private finish(board: Position, won: PlayerIndex): void {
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
      board: this.rules.snapshot(board),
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
