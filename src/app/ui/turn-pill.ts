import { Component, input } from '@angular/core';

import { Chalk } from '../settings/new-game-settings';

/** Whose move it is: the player's chalk dot and a Caveat line (design.md §4). */
@Component({
  selector: 'app-turn-pill',
  template: `
    <div
      data-turn-pill
      role="status"
      class="flex items-center gap-2.5 rounded-pill bg-sheet px-3.5 py-2.5"
    >
      <span
        aria-hidden="true"
        class="size-3 shrink-0 rounded-pill"
        [attr.data-chalk]="chalk()"
        [style.background]="chalk() ? 'var(--chalk-' + chalk() + ')' : 'var(--chalk-dim)'"
      ></span>
      <span class="font-hand text-h3 leading-none">{{ text() }}</span>
    </div>
  `,
})
export class TurnPill {
  readonly text = input.required<string>();
  /** The player's chalk; none for the Computer, drawn in chalk-dim. */
  readonly chalk = input<Chalk | null>(null);
}
