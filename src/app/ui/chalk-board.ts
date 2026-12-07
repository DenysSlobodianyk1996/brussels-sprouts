import { Component, input } from '@angular/core';

/**
 * The slate surface games are drawn on. Empty for now: the Game feature
 * draws marks and curves into it.
 */
@Component({
  selector: 'app-chalk-board',
  template: `<svg class="block size-full" aria-hidden="true"></svg>`,
  host: {
    class: 'block bg-board',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label()',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
})
export class ChalkBoard {
  /** Accessible name; leave empty when the board is only a backdrop. */
  readonly label = input<string>();
}
