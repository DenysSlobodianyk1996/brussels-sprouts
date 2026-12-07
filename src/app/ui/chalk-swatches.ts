import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CHALKS, Chalk } from '../settings/new-game-settings';

/**
 * The colour swatch row: the eight player chalks as a radio group. The chalk the other player
 * holds can't be picked.
 */
@Component({
  selector: 'app-chalk-swatches',
  imports: [TranslatePipe],
  template: `
    <div role="radiogroup" [attr.aria-label]="label()" class="grid grid-cols-8">
      @for (chalk of chalks; track chalk) {
        <button
          type="button"
          role="radio"
          class="group grid h-11 w-full place-items-center rounded-pill focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-chalk disabled:cursor-not-allowed"
          [attr.aria-label]="'chalk.' + chalk | translate"
          [attr.aria-checked]="chalk === value()"
          [disabled]="chalk === taken()"
          (click)="picked.emit(chalk)"
        >
          <span
            aria-hidden="true"
            class="size-[26px] rounded-pill transition-[border-width] duration-fast ease-chalk group-disabled:opacity-20 group-aria-checked:border-3 group-aria-checked:border-chalk"
            [style.background]="'var(--chalk-' + chalk + ')'"
          ></span>
        </button>
      }
    </div>
  `,
})
export class ChalkSwatches {
  /** Accessible name of the row, e.g. "Player 1 colour". */
  readonly label = input.required<string>();
  readonly value = input.required<Chalk>();
  /** The chalk the other player holds, if it can't be picked here. */
  readonly taken = input<Chalk | null>(null);
  readonly picked = output<Chalk>();

  protected readonly chalks = CHALKS;
}
