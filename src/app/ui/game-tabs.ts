import { Component, input, model } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { GAMES, Game } from '../settings/new-game-settings';

/** A tab per Game (Sprouts, Brussels Sprouts) as a segmented pill. Pair it with a `role="tabpanel"`. */
@Component({
  selector: 'app-game-tabs',
  imports: [TranslatePipe],
  template: `
    <div
      role="tablist"
      [attr.aria-label]="'newGame.game' | translate"
      class="grid grid-cols-2 gap-1.5 rounded-pill bg-board p-1"
    >
      @for (each of games; track each) {
        <button
          type="button"
          role="tab"
          [id]="idPrefix() + '-' + each"
          [attr.aria-selected]="each === game()"
          [attr.aria-controls]="panelId()"
          class="min-h-11 rounded-pill px-2 text-body font-medium text-chalk-dim transition-colors duration-fast ease-chalk focus-visible:outline-2 focus-visible:outline-chalk aria-selected:bg-chalk aria-selected:text-ground"
          (click)="game.set(each)"
        >
          {{ 'newGame.' + each | translate }}
        </button>
      }
    </div>
  `,
})
export class GameTabs {
  /** The Game whose tab is selected. */
  readonly game = model.required<Game>();
  /** Prefix for the tabs' ids, so the tab panel can be labelled by `<prefix>-<game>`. */
  readonly idPrefix = input.required<string>();
  /** Id of the tab panel the tabs control. */
  readonly panelId = input.required<string>();

  protected readonly games = GAMES;
}
