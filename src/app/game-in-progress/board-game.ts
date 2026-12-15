import {
  DestroyRef,
  Injectable,
  InjectionToken,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';

import { COMPUTER, COMPUTER_PAUSE } from '../computer/computer';
import { RULES } from '../engine/games';
import { Move, PlayerIndex, Position, Rules } from '../engine/rules';
import { Board } from '../engine/sprouts';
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
 * the game in progress is cleared. Its setup stays, for the result sheet and a Rematch. In Sprouts,
 * whenever it is the Computer's turn, also after Resume, the Computer is asked for its Move, which
 * is played after a short pause.
 */
@Injectable()
export class BoardGame {
  private readonly history = inject(GameHistory);
  private readonly inProgress = inject(GameInProgress);
  private readonly saved = this.inProgress.record();
  private readonly settings = inject(NewGameSettings);
  private readonly coinToss = inject(COIN_TOSS);
  private readonly computer = inject(COMPUTER);
  private readonly computerPause = inject(COMPUTER_PAUSE);
  /** Counts the positions the Computer was asked about, so an answer for an old one is dropped. */
  private asked = 0;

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

  constructor() {
    effect(() => {
      const board = this._board();
      untracked(() => void this.askComputer(board));
    });
    inject(DestroyRef).onDestroy(() => (this.asked = NaN));
  }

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

  /** When the Computer is to move on `board`, plays its Move after its pause at the least. */
  private async askComputer(board: Position): Promise<void> {
    const asked = ++this.asked;
    if (
      this.setup.game !== 'sprouts' || // The Computer plays Sprouts only, so far.
      this.rules.winner(board) !== null ||
      this.setup.players[board.turn].chalk !== null
    ) {
      return;
    }
    const { game, difficulty } = this.setup;
    const [move] = await Promise.all([
      this.computer.move(board as Board, game, difficulty),
      pause(this.computerPause),
    ]);
    if (asked === this.asked) {
      this.play(move);
    }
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

/**
 * Resolves after `ms`. An interval stopped on its first tick rather than a timeout: the page
 * driver's clock (`wait`) moves intervals only.
 */
function pause(ms: number): Promise<void> {
  return new Promise((resolve) => {
    const id = setInterval(() => {
      clearInterval(id);
      resolve();
    }, ms);
  });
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
