import { Component, input } from '@angular/core';

/** The names of the app's small line icons. */
export type IconName = 'menu' | 'info' | 'close' | 'back' | 'previous' | 'next' | 'minus' | 'plus';

/**
 * A small chalk line icon, drawn as SVG so it sits in the exact centre of its button (text glyphs
 * such as × ≡ ‹ sit on the font's baseline and look off-centre). Decorative: the button carries the
 * accessible name.
 */
@Component({
  selector: 'app-icon',
  host: { class: 'inline-flex', 'aria-hidden': 'true' },
  template: `
    <svg
      viewBox="0 0 24 24"
      [attr.width]="size()"
      [attr.height]="size()"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      focusable="false"
    >
      @switch (name()) {
        @case ('menu') {
          <path d="M5 7h14M5 12h14M5 17h14" />
        }
        @case ('info') {
          <path d="M12 11v7" />
          <circle cx="12" cy="6.5" r="0.6" fill="currentColor" stroke-width="1.6" />
        }
        @case ('close') {
          <path d="M7 7l10 10M17 7L7 17" />
        }
        @case ('back') {
          <path d="M14.5 6l-6 6 6 6" />
        }
        @case ('previous') {
          <path d="M14.5 6l-6 6 6 6" />
        }
        @case ('next') {
          <path d="M9.5 6l6 6-6 6" />
        }
        @case ('minus') {
          <path d="M6 12h12" />
        }
        @case ('plus') {
          <path d="M12 6v12M6 12h12" />
        }
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  /** Width and height in px. */
  readonly size = input(20);
}
