import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  output,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * The result sheet (design screen 10), over the final board: the winner in their chalk (the one
 * exclamation mark the voice allows), how the game ended, in Brussels Sprouts the trick, Rematch
 * and Change settings. The game is
 * over, so it can't be dismissed: the player picks one of the two.
 */
@Component({
  selector: 'app-result-sheet',
  imports: [TranslatePipe],
  template: `
    <div class="fixed inset-0 z-10 bg-ground/40" aria-hidden="true"></div>
    <section
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="'result.title' | translate"
      class="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md flex-col gap-2.5 rounded-t-sheet bg-sheet p-4 pb-[max(var(--space-4),env(safe-area-inset-bottom))]"
    >
      <div role="status" class="flex flex-col gap-2.5">
        <h2
          class="font-hand text-hero leading-none font-bold"
          [attr.data-winner]="chalk()"
          [style.color]="'var(--chalk-' + chalk() + ')'"
        >
          {{ title() }}
        </h2>
        <p class="text-body text-chalk-dim">{{ ending() }}</p>
        @if (trick(); as trick) {
          <p class="rounded-input bg-board p-2.5 text-meta text-muted" data-trick>{{ trick }}</p>
        }
      </div>
      <button type="button" class="btn-primary" (click)="rematch.emit()">
        {{ 'result.rematch' | translate }}
      </button>
      <button type="button" class="btn-secondary" (click)="changeSettings.emit()">
        {{ 'result.changeSettings' | translate }}
      </button>
    </section>
  `,
})
export class ResultSheet {
  /** "Olena wins!" */
  readonly title = input.required<string>();
  /** How it ended: who had no move left, after how many. */
  readonly ending = input.required<string>();
  /** The winner's chalk, `dim` for the Computer. */
  readonly chalk = input.required<string>();
  /** Brussels Sprouts: the trick revealed (B4, A1); null in Sprouts. */
  readonly trick = input<string | null>(null);

  readonly rematch = output<void>();
  readonly changeSettings = output<void>();

  constructor() {
    const element: HTMLElement = inject(ElementRef).nativeElement;
    afterNextRender(() => element.querySelector('button')?.focus(), {
      injector: inject(Injector),
    });
  }
}
