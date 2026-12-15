import { Injectable, computed, inject, signal } from '@angular/core';

import { Chalk, Difficulty, Game, NewGameSettings } from '../settings/new-game-settings';
import { GameInProgress } from './game-in-progress';

/** A player as the Game screen shows them; `chalk` null = the Computer. */
export interface PlayerShown {
  /** The typed name, trimmed; '' when left empty. */
  name: string;
  chalk: Chalk | null;
}

/**
 * The Game and players on the Game screen: the saved game in progress when there is one (so a
 * Resumed game is shown as it was played, whatever the New game sheet says now), else the New
 * game settings of a game just started.
 */
@Injectable({ providedIn: 'root' })
export class GameBeingPlayed {
  private readonly inProgress = inject(GameInProgress);
  private readonly settings = inject(NewGameSettings);

  readonly game = computed<Game>(() => this.inProgress.record()?.game ?? this.settings.game());

  readonly players = computed<[PlayerShown, PlayerShown]>(() => {
    const record = this.inProgress.record();
    if (record) {
      const p2 = record.player2;
      return [
        { name: record.player1.name.trim(), chalk: record.player1.chalk },
        'computer' in p2 ? { name: '', chalk: null } : { name: p2.name.trim(), chalk: p2.chalk },
      ];
    }
    const s = this.settings;
    return [
      { name: s.name1().trim(), chalk: s.chalk1() },
      s.opponent() === 'computer'
        ? { name: '', chalk: null }
        : { name: s.name2().trim(), chalk: s.chalk2() },
    ];
  });

  /** Starting dots (Sprouts) or starting crosses (Brussels Sprouts). */
  readonly starting = computed(
    () => this.inProgress.record()?.starting ?? this.settings.starting(),
  );

  /** The Computer's Difficulty in Sprouts; null against a Friend and in Brussels Sprouts. */
  readonly difficulty = computed<Difficulty | null>(() => {
    const record = this.inProgress.record();
    if (record) {
      return 'computer' in record.player2 ? record.player2.computer : null;
    }
    const s = this.settings;
    return s.opponent() === 'computer' && s.game() === 'sprouts' ? s.difficulty() : null;
  });

  /** True against the Computer. */
  readonly vsComputer = computed(() => this.players()[1].chalk === null);

  /**
   * True while the Game screen shows a finished game (the result sheet): leaving it loses nothing.
   * The game on the board sets it.
   */
  readonly over = signal(false);
}
