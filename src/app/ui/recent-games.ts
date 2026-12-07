import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { GameHistory } from '../history/game-history';
import { HistoryList } from './history-list';

/**
 * The New game sheet's History accordion (design screen 16a): closed by default; open, it shows the
 * newest 3 finished games and an "All games (n)" link to the History page.
 */
@Component({
  selector: 'app-recent-games',
  imports: [HistoryList, RouterLink, TranslatePipe],
  template: `
    <button
      type="button"
      class="flex min-h-11 w-full items-center justify-between border-t border-line px-0.5 text-body font-medium text-chalk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk"
      [attr.aria-controls]="open() ? 'recent-games' : null"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      <span>{{ 'history.recent' | translate }}</span>
      <span
        aria-hidden="true"
        class="transition-transform duration-base ease-chalk"
        [class.rotate-180]="open()"
        >⌄</span
      >
    </button>
    @if (open()) {
      <div id="recent-games" class="flex flex-col gap-2 pt-1">
        <app-history-list [entries]="history.recent()" [label]="'history.recent' | translate" />
        <a
          routerLink="/history"
          class="self-start py-2 text-body text-chalk underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk"
          >{{ 'history.allGames' | translate: { count: history.entries().length } }}</a
        >
      </div>
    }
  `,
  host: { class: 'block' },
})
export class RecentGames {
  protected readonly history = inject(GameHistory);
  protected readonly open = signal(false);
}
