import { Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { DEFAULT_GAME, GameId } from '../../games';
import { ChalkBoard } from '../../ui/chalk-board';
import { InfoButton } from '../../ui/info-panel';

/** The Game screen: a full-bleed chalk board. Empty until the Game feature draws on it. */
@Component({
  selector: 'app-game-page',
  imports: [ChalkBoard, InfoButton, TranslatePipe],
  template: `
    <main class="fixed inset-0">
      <app-chalk-board class="size-full" [label]="'game.board' | translate" />
      <app-info-button
        class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] right-3"
        [game]="game()"
      />
    </main>
  `,
})
export class GamePage {
  /**
   * The Game being played. Sprouts until the New game settings reach this screen (#9): then
   * read the chosen Game here, and the info panel opens on its tab.
   */
  protected readonly game = signal<GameId>(DEFAULT_GAME);
}
