import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { Overlay, OverlayStack } from './overlay-stack';

/** The round ≡ button in the Game screen's top bar; opens the game menu. */
@Component({
  selector: 'app-game-menu-button',
  imports: [TranslatePipe],
  template: `
    <button
      #opener
      type="button"
      aria-haspopup="menu"
      [attr.aria-expanded]="overlays.isOpen('menu')"
      [attr.aria-label]="'gameMenu.button' | translate"
      class="btn-round"
      (click)="overlays.toggle('menu', opener)"
    >
      <span aria-hidden="true">≡</span>
    </button>
  `,
})
export class GameMenuButton {
  protected readonly overlays = inject(OverlayStack);
}

/** The game menu (screen 14): a sheet at the foot of the Game screen. */
@Component({
  selector: 'app-game-menu',
  imports: [Overlay, TranslatePipe],
  template: `
    @if (overlays.isOpen('menu')) {
      <div class="fixed inset-0 z-10 bg-ground/60" aria-hidden="true"></div>
      <div
        appOverlay="menu"
        role="menu"
        [attr.aria-label]="'gameMenu.menu' | translate"
        class="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md flex-col gap-0.5 rounded-t-sheet bg-board px-3 pt-3 pb-[max(var(--space-6),env(safe-area-inset-bottom))]"
      >
        <button type="button" role="menuitem" class="menu-item text-chalk">
          {{ 'gameMenu.newGame' | translate }}
        </button>
        <button type="button" role="menuitem" class="menu-item text-chalk">
          {{ 'gameMenu.language' | translate }}
        </button>
        <button type="button" role="menuitem" class="menu-item text-chalk">
          {{ 'gameMenu.howToPlay' | translate }}
        </button>
        <button type="button" role="menuitem" class="menu-item text-error">
          {{ 'gameMenu.leave' | translate }}
        </button>
      </div>
    }
  `,
})
export class GameMenu {
  protected readonly overlays = inject(OverlayStack);
}
