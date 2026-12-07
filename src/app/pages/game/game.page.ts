import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { NewGameSettings } from '../../settings/new-game-settings';
import { ChalkBoard } from '../../ui/chalk-board';
import { GameMenuButton } from '../../ui/game-menu';
import { InfoButton } from '../../ui/info-panel';
import { TurnPill } from '../../ui/turn-pill';

/**
 * The Game screen: a full-bleed chalk board and the turn pill of the first player. The board stays
 * empty until the Game feature draws on it.
 */
@Component({
  selector: 'app-game-page',
  imports: [ChalkBoard, GameMenuButton, InfoButton, TranslatePipe, TurnPill],
  template: `
    @let name = firstPlayerName() || ('newGame.player1' | translate);
    <main class="fixed inset-0">
      <app-chalk-board class="size-full" [label]="'game.board' | translate" />
      <app-game-menu-button
        class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] left-3"
      />
      <app-info-button
        class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] right-3"
        [game]="settings.game()"
      />
      <app-turn-pill
        class="absolute inset-x-4 bottom-[max(var(--space-4),env(safe-area-inset-bottom))] mx-auto max-w-md"
        [text]="
          addressesYou() ? ('game.yourTurn' | translate) : ('game.turn' | translate: { name })
        "
        [chalk]="settings.chalk1()"
      />
    </main>
  `,
})
export class GamePage {
  protected readonly settings = inject(NewGameSettings);

  /** Player 1 moves first until the Game feature tosses the coin. */
  protected readonly firstPlayerName = computed(() => this.settings.name1().trim());

  /** Against the Computer, a nameless player 1 is simply "you". */
  protected readonly addressesYou = computed(
    () => !this.firstPlayerName() && this.settings.opponent() === 'computer',
  );
}
