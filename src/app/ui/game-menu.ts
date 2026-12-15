import {
  Component,
  DestroyRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { GameBeingPlayed } from '../game-in-progress/game-being-played';
import { InfoPanelState } from './info-panel';
import { LanguageList } from './language-list';
import { LeaveGame } from './leave-dialog';
import { Overlay, OverlayStack } from './overlay-stack';
import { Icon } from './icon';

/** The round ≡ button in the Game screen's top bar; opens the game menu. */
@Component({
  selector: 'app-game-menu-button',
  imports: [Icon, TranslatePipe],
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
      <app-icon name="menu" />
    </button>
  `,
})
export class GameMenuButton {
  protected readonly overlays = inject(OverlayStack);
}

/**
 * The game menu (screen 14): a sheet at the foot of the Game screen. Its Language item turns the
 * same sheet into the language list, with a back row; Escape and Android back step back to the items.
 */
@Component({
  selector: 'app-game-menu',
  imports: [Overlay, TranslatePipe, LanguageList],
  template: `
    @if (overlays.isOpen('menu')) {
      <div class="fixed inset-0 z-10 bg-ground/60" aria-hidden="true"></div>
      <div
        #sheet
        appOverlay="menu"
        role="menu"
        [attr.aria-label]="(choosingLanguage() ? 'language.menu' : 'gameMenu.menu') | translate"
        class="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md flex-col gap-0.5 rounded-t-sheet bg-board px-3 pt-3 pb-[max(var(--space-6),env(safe-area-inset-bottom))]"
      >
        @if (choosingLanguage()) {
          <button
            type="button"
            role="menuitem"
            class="menu-item gap-2 text-chalk-dim"
            [attr.aria-label]="'gameMenu.back' | translate"
            (click)="backToItems(sheet)"
          >
            <span aria-hidden="true">‹ {{ 'gameMenu.language' | translate }}</span>
          </button>
          <app-language-list (chosen)="overlays.close('menu')" />
        } @else {
          <button type="button" role="menuitem" class="menu-item text-chalk" (click)="newGame()">
            {{ 'gameMenu.newGame' | translate }}
          </button>
          <button
            type="button"
            role="menuitem"
            data-language-item
            class="menu-item text-chalk"
            (click)="chooseLanguage(sheet)"
          >
            {{ 'gameMenu.language' | translate }}
          </button>
          <button type="button" role="menuitem" class="menu-item text-chalk" (click)="howToPlay()">
            {{ 'gameMenu.howToPlay' | translate }}
          </button>
          <button
            type="button"
            role="menuitem"
            class="menu-item text-error"
            (click)="leaving.ask(null, 'menu')"
          >
            {{ 'gameMenu.leave' | translate }}
          </button>
        }
      </div>
    }
  `,
})
export class GameMenu {
  protected readonly overlays = inject(OverlayStack);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);

  protected readonly leaving = inject(LeaveGame);
  private readonly playing = inject(GameBeingPlayed);
  private readonly infoPanel = inject(InfoPanelState);

  /** True while the sheet shows the language list instead of the menu items. */
  protected readonly choosingLanguage = signal(false);
  private sheet: HTMLElement | null = null;

  constructor() {
    const stopBack = this.overlays.onBack('menu', () => {
      if (!this.choosingLanguage() || !this.sheet) {
        return false;
      }
      this.backToItems(this.sheet);
      return true;
    });
    inject(DestroyRef).onDestroy(stopBack);
    // Every opening starts on the menu items.
    effect(() => {
      if (!this.overlays.isOpen('menu')) {
        this.choosingLanguage.set(false);
      }
    });
  }

  protected chooseLanguage(sheet: HTMLElement): void {
    this.sheet = sheet;
    this.choosingLanguage.set(true);
    this.focusAfterRender(sheet, '[aria-checked="true"]');
  }

  protected backToItems(sheet: HTMLElement): void {
    this.choosingLanguage.set(false);
    this.focusAfterRender(sheet, '[data-language-item]');
  }

  /** Opens the info panel on the Game being played, as the info button does. */
  protected howToPlay(): void {
    this.infoPanel.game.set(this.playing.game());
    this.overlays.replace('menu', 'info');
  }

  protected newGame(): void {
    this.overlays.close('menu');
    void this.router.navigateByUrl('/new');
  }

  private focusAfterRender(sheet: HTMLElement, selector: string): void {
    afterNextRender(() => sheet.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }
}
