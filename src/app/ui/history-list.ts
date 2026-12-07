import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { HistoryEntry } from '../history/game-history';

/**
 * Finished games, newest first, as cards (design screen 16), or a friendly line when there are none.
 * Used by the New game sheet's Recent games accordion and by the History page.
 */
@Component({
  selector: 'app-history-list',
  imports: [TranslatePipe],
  template: `
    @if (entries().length) {
      <ul class="flex flex-col gap-2" [attr.aria-label]="label()"></ul>
    } @else {
      <p class="py-2 text-body text-muted">{{ 'history.empty' | translate }}</p>
    }
  `,
  host: { class: 'block' },
})
export class HistoryList {
  readonly entries = input.required<readonly HistoryEntry[]>();
  /** Accessible name of the list. */
  readonly label = input.required<string>();
}
