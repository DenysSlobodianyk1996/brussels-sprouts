import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { GameHistory } from '../../history/game-history';
import { HistoryList } from '../../ui/history-list';
import { Icon } from '../../ui/icon';

/** The History page (design screen 16b): up to 20 finished games, newest first. */
@Component({
  selector: 'app-history-page',
  imports: [Icon, HistoryList, TranslatePipe],
  template: `
    <main class="safe-area mx-auto flex min-h-dvh max-w-md flex-col gap-3">
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="grid size-11 shrink-0 place-items-center rounded-pill bg-sheet text-h3 text-chalk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk"
          [attr.aria-label]="'history.back' | translate"
          (click)="back()"
        >
          <app-icon name="back" />
        </button>
        <h1 class="font-hand text-h2 leading-none font-bold">{{ 'history.title' | translate }}</h1>
      </div>
      <app-history-list [entries]="history.entries()" [label]="'history.title' | translate" />
    </main>
  `,
})
export class HistoryPage {
  protected readonly history = inject(GameHistory);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  /** One page back; opened directly (no page before it), back leads to the New game sheet. */
  protected back(): void {
    if (this.router.lastSuccessfulNavigation()?.previousNavigation) {
      this.location.back();
    } else {
      void this.router.navigateByUrl('/new');
    }
  }
}
