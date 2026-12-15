import { Component, booleanAttribute, input, model, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { Game } from '../settings/new-game-settings';
import { GameTabs } from './game-tabs';
import { HowToPlay } from './how-to-play';

/**
 * A tab per Game over that Game's How to play, optionally with a link to its full rules. Used on
 * Welcome and in the info panel; give each place its own `idPrefix` so tab ids stay unique.
 */
@Component({
  selector: 'app-how-to-play-tabs',
  imports: [GameTabs, HowToPlay, RouterLink, TranslatePipe],
  host: { class: 'flex flex-col gap-2.5' },
  template: `
    <app-game-tabs [idPrefix]="idPrefix()" [panelId]="idPrefix() + 'panel'" [(game)]="game" />
    <div
      [id]="idPrefix() + 'panel'"
      role="tabpanel"
      [attr.aria-labelledby]="idPrefix() + '-' + game()"
      class="flex flex-col gap-2.5"
    >
      @switch (game()) {
        @case ('sprouts') {
          <app-how-to-play game="sprouts" />
        }
        @case ('brussels') {
          <app-how-to-play game="brussels" />
        }
      }
      @if (fullRules()) {
        <a
          routerLink="/rules"
          [queryParams]="{ game: game() }"
          class="self-start px-1.5 py-2 text-body text-lime underline-offset-4 hover:text-chalk hover:underline focus-visible:outline-2 focus-visible:outline-chalk"
          (click)="rulesOpened.emit()"
        >
          {{ 'info.fullRules' | translate }}
        </a>
      }
    </div>
  `,
})
export class HowToPlayTabs {
  /** The Game whose tab is selected. */
  readonly game = model.required<Game>();
  /** Prefix for the tabs' and tab panel's ids; unique per place the component is used. */
  readonly idPrefix = input.required<string>();
  /** Whether to show the "Full rules" link under the How to play. */
  readonly fullRules = input(false, { transform: booleanAttribute });
  /** The "Full rules" link was followed. */
  readonly rulesOpened = output();
}
