import { Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

export interface ChoiceOption {
  value: string;
  /** Translation key of the option's visible name. */
  key: string;
}

/** A pill toggle of two or three options with radio-group semantics (Game, Opponent, Difficulty). */
@Component({
  selector: 'app-choice-toggle',
  imports: [TranslatePipe],
  template: `
    <div
      role="radiogroup"
      [attr.aria-label]="label()"
      class="grid auto-cols-fr grid-flow-col gap-1.5 rounded-pill bg-board p-1"
    >
      @for (option of options(); track option.value) {
        <button
          type="button"
          role="radio"
          [attr.aria-checked]="option.value === value()"
          class="min-h-11 rounded-pill px-2 text-[13px] font-medium text-chalk-dim transition-colors duration-fast ease-chalk focus-visible:outline-2 focus-visible:outline-chalk aria-checked:bg-chalk aria-checked:text-ground"
          (click)="picked.emit(option.value)"
        >
          {{ option.key | translate }}
        </button>
      }
    </div>
  `,
})
export class ChoiceToggle {
  /** Accessible name of the group, e.g. "Game". */
  readonly label = input.required<string>();
  readonly options = input.required<ChoiceOption[]>();
  readonly value = input.required<string>();
  readonly picked = output<string>();
}
