import { Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { LanguageList } from './language-list';
import { Overlay, OverlayStack } from './overlay-stack';

/** The dropdown's width (Tailwind `w-52`), gap to its button and margin from the viewport edge. */
const WIDTH = 208;
const GAP = 8;
const MARGIN = 12;
/** Six 44 px rows plus padding: enough to decide whether the dropdown fits below its button. */
const HEIGHT = 6 * 46 + 12;

interface Placement {
  readonly top: number | null;
  readonly bottom: number | null;
  readonly left: number;
}

/**
 * The language dropdown: the six languages, anchored to the button that opened it. It opens just
 * below the button with its right edge on the button's right edge, flips above when there is no
 * room below, and stays inside the viewport.
 */
@Component({
  selector: 'app-language-menu',
  imports: [Overlay, TranslatePipe, LanguageList],
  host: { '(window:resize)': 'reposition()', '(window:scroll)': 'reposition()' },
  template: `
    @if (overlays.isOpen('language')) {
      @let at = placement();
      <div
        appOverlay="language"
        role="menu"
        [attr.aria-label]="'language.menu' | translate"
        class="fixed z-20 flex w-52 flex-col gap-0.5 rounded-card border border-line bg-board p-1.5 shadow-lg"
        [style.top.px]="at.top"
        [style.bottom.px]="at.bottom"
        [style.left.px]="at.left"
      >
        <app-language-list (chosen)="overlays.close('language')" />
      </div>
    }
  `,
})
export class LanguageMenu {
  protected readonly overlays = inject(OverlayStack);
  private readonly viewport = signal(viewportSize());

  protected readonly placement = computed<Placement>(() => {
    const { width, height } = this.viewport();
    const opener = this.overlays.openerOf('language');
    const button = opener?.getBoundingClientRect() ?? {
      top: MARGIN,
      bottom: MARGIN,
      right: width - MARGIN,
    };
    const left = Math.max(MARGIN, Math.min(button.right - WIDTH, width - WIDTH - MARGIN));
    const fitsBelow = button.bottom + GAP + HEIGHT <= height - MARGIN;
    const fitsAbove = button.top - GAP - HEIGHT >= MARGIN;
    return fitsBelow || !fitsAbove
      ? { top: button.bottom + GAP, bottom: null, left }
      : { top: null, bottom: height - button.top + GAP, left };
  });

  protected reposition(): void {
    this.viewport.set(viewportSize());
  }
}

function viewportSize(): { width: number; height: number } {
  return { width: window.innerWidth, height: window.innerHeight };
}
