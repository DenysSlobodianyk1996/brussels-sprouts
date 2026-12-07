import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { Game } from '../settings/new-game-settings';
import { Icon } from './icon';

const STEPS = [1, 2, 3, 4, 5] as const;

/** How long each step stays on screen while playing (design canvas: 2.8 s). */
const STEP_TIME = 2800;

function prefersReducedMotion(): boolean {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * How to play: five numbered steps of a Game beside a small board that shows each step.
 * The drawings are fixed illustrations (design canvas "HowTo"), not engine output.
 */
@Component({
  selector: 'app-how-to-play',
  imports: [Icon, TranslatePipe],
  template: `
    <svg
      viewBox="20 20 175 130"
      role="img"
      [attr.aria-label]="'howTo.board.step' + current() | translate"
      class="block aspect-[175/130] w-full rounded-card bg-board"
    >
      @if (game() === 'sprouts') {
        <g fill="none" stroke-width="3" stroke-linecap="round">
          <path
            d="M60 100 C 75 50, 125 50, 140 100"
            class="stroke-lime"
            [class.opacity-0]="current() < 2"
            [class.chalk-draw]="current() === 2"
          />
          <path
            d="M60 100 C 70 20, 120 30, 112 125"
            class="stroke-error"
            stroke-width="2.5"
            stroke-dasharray="4 5"
            [class.opacity-0]="current() !== 4"
          />
          <path
            d="M140 100 C 195 60, 195 150, 140 100"
            class="stroke-pink"
            [class.opacity-0]="current() < 5"
            [class.chalk-draw]="current() === 5"
          />
        </g>
        <g class="fill-board stroke-chalk" stroke-width="2.5">
          <circle cx="60" cy="100" r="5" />
          <circle cx="140" cy="100" r="5" />
          <circle
            cx="100"
            cy="62.5"
            r="5"
            class="transition-opacity duration-slow ease-chalk"
            [class.opacity-0]="current() < 3"
          />
          <circle
            cx="181"
            cy="104"
            r="5"
            class="transition-opacity duration-slow ease-chalk"
            [class.opacity-0]="current() < 5"
          />
        </g>
      } @else {
        <g fill="none" stroke-width="3" stroke-linecap="round">
          <path
            d="M72 100 C 90 60, 110 60, 128 100"
            class="stroke-lime"
            [class.opacity-0]="current() < 2"
            [class.chalk-draw]="current() === 2"
          />
          <path
            d="M66 112 C 70 150, 130 60, 104 40"
            class="stroke-error"
            stroke-width="2.5"
            stroke-dasharray="4 5"
            [class.opacity-0]="current() !== 4"
          />
          <path
            d="M60 88 C 55 40, 95 30, 100 60"
            class="stroke-pink"
            [class.opacity-0]="current() < 5"
            [class.chalk-draw]="current() === 5"
          />
        </g>
        <g class="stroke-chalk" stroke-width="3" stroke-linecap="round">
          <line x1="48" y1="100" x2="72" y2="100" />
          <line x1="60" y1="88" x2="60" y2="112" />
          <line x1="128" y1="100" x2="152" y2="100" />
          <line x1="140" y1="88" x2="140" y2="112" />
          <line
            x1="100"
            y1="58"
            x2="100"
            y2="82"
            class="transition-opacity duration-slow ease-chalk"
            [class.opacity-0]="current() < 3"
          />
          <line
            x1="71.9"
            y1="35.7"
            x2="80.5"
            y2="53.8"
            class="transition-opacity duration-slow ease-chalk"
            [class.opacity-0]="current() < 5"
          />
        </g>
        <g class="fill-hint">
          <circle cx="48" cy="100" r="3.5" />
          <circle cx="60" cy="112" r="3.5" />
          <circle cx="152" cy="100" r="3.5" />
          <circle cx="140" cy="88" r="3.5" />
          <circle cx="140" cy="112" r="3.5" />
          <circle
            cx="100"
            cy="82"
            r="3.5"
            class="transition-opacity duration-slow ease-chalk"
            [class.opacity-0]="current() < 3"
          />
        </g>
      }
    </svg>

    <ol
      role="list"
      [attr.aria-label]="'howTo.steps' | translate"
      class="m-0 flex list-none flex-col gap-0.5 p-0"
    >
      @for (step of steps; track step) {
        <li>
          <button
            type="button"
            [attr.aria-current]="step === current() ? 'step' : null"
            class="flex min-h-11 w-full items-start gap-2 rounded-input px-2 py-1.5 text-left text-body leading-snug text-muted transition-colors duration-fast ease-chalk hover:text-chalk focus-visible:outline-2 focus-visible:outline-chalk aria-[current=step]:bg-sheet aria-[current=step]:text-chalk"
            (click)="pick(step)"
          >
            <span aria-hidden="true" class="w-4 shrink-0 font-hand text-[20px] leading-none">{{
              step
            }}</span>
            <span>{{ stepKey(step) | translate }}</span>
          </button>
        </li>
      }
    </ol>

    <div class="flex items-center justify-between">
      <button
        type="button"
        class="step-arrow"
        [attr.aria-label]="'howTo.previous' | translate"
        (click)="pick(((current() + 3) % 5) + 1)"
      >
        <app-icon name="previous" />
      </button>
      @if (!reducedMotion) {
        <button
          type="button"
          class="min-h-11 rounded-pill bg-sheet px-3.5 text-meta font-medium text-chalk-dim focus-visible:outline-2 focus-visible:outline-chalk"
          [attr.aria-label]="(playing() ? 'howTo.pauseSteps' : 'howTo.playSteps') | translate"
          (click)="playing.set(!playing())"
        >
          {{ (playing() ? 'howTo.pause' : 'howTo.play') | translate }}
        </button>
      }
      <button
        type="button"
        class="step-arrow"
        [attr.aria-label]="'howTo.next' | translate"
        (click)="pick((current() % 5) + 1)"
      >
        <app-icon name="next" />
      </button>
    </div>
  `,
  host: { class: 'flex flex-col gap-2' },
})
export class HowToPlay {
  /** Which Game's rules to show. */
  readonly game = input.required<Game>();

  protected readonly steps = STEPS;
  protected readonly current = signal(1);

  /** With reduced motion (system setting) the steps never play by themselves. */
  protected readonly reducedMotion = prefersReducedMotion();
  protected readonly playing = signal(!this.reducedMotion);

  constructor() {
    const timer = setInterval(() => {
      if (this.playing()) {
        this.current.update((step) => (step % STEPS.length) + 1);
      }
    }, STEP_TIME);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected stepKey(step: number): string {
    return `howTo.${this.game()}.step${step}`;
  }

  /** The player takes control: show this step and stop playing. */
  protected pick(step: number): void {
    this.current.set(step);
    this.playing.set(false);
  }
}
