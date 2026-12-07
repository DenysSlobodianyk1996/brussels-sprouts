import { Component, Injectable, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { Game } from '../settings/new-game-settings';
import { GameTabs } from './game-tabs';
import { HowToPlay } from './how-to-play';
import { Overlay, OverlayStack } from './overlay-stack';
import { Icon } from './icon';

/** Opens the info panel (an overlay) on a Game's tab. */
@Injectable({ providedIn: 'root' })
export class InfoPanelState {
  private readonly overlays = inject(OverlayStack);

  /** The tab the panel shows. */
  readonly game = signal<Game>('sprouts');

  /** For the info button: opens the panel on `game`'s tab, or closes it when already open. */
  toggle(game: Game, opener: HTMLElement): void {
    if (!this.overlays.isOpen('info')) {
      this.game.set(game);
    }
    this.overlays.toggle('info', opener);
  }
}

/** The round "i" button on Welcome and Game that opens the info panel. */
@Component({
  selector: 'app-info-button',
  imports: [Icon, TranslatePipe],
  template: `
    <button
      #opener
      type="button"
      aria-haspopup="dialog"
      [attr.aria-expanded]="overlays.isOpen('info')"
      [attr.aria-label]="'howTo.title' | translate"
      class="btn-round border-[1.5px] border-chalk bg-transparent"
      (click)="panel.toggle(game(), opener)"
    >
      <app-icon name="info" />
    </button>
  `,
})
export class InfoButton {
  /** The Game the player is looking at: the panel opens on its tab. */
  readonly game = input.required<Game>();

  protected readonly overlays = inject(OverlayStack);
  protected readonly panel = inject(InfoPanelState);
}

/** The info panel: slides in from the right with a tab per Game, its How to play and Full rules. */
@Component({
  selector: 'app-info-panel',
  imports: [Icon, GameTabs, HowToPlay, Overlay, RouterLink, TranslatePipe],
  template: `
    @if (overlays.isOpen('info')) {
      <div class="fixed inset-0 z-10 bg-ground/60" aria-hidden="true"></div>
      <section
        appOverlay="info"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="'howTo.title' | translate"
        class="slide-in-right fixed inset-y-0 right-0 z-20 flex w-[calc(100%_-_12px)] max-w-sm flex-col gap-2.5 overflow-y-auto border-l border-line bg-ground px-2.5 pt-[max(var(--space-4),env(safe-area-inset-top))] pb-[max(var(--space-4),env(safe-area-inset-bottom))]"
      >
        <div class="flex items-center justify-between px-1.5">
          <h2 class="font-hand text-h2 leading-none font-bold">{{ 'howTo.title' | translate }}</h2>
          <button
            type="button"
            class="btn-round"
            [attr.aria-label]="'info.close' | translate"
            (click)="overlays.close('info')"
          >
            <app-icon name="close" />
          </button>
        </div>
        <app-game-tabs idPrefix="info-tab" panelId="info-tabpanel" [(game)]="game" />
        <div
          id="info-tabpanel"
          role="tabpanel"
          [attr.aria-labelledby]="'info-tab-' + game()"
          class="flex flex-col gap-2.5"
        >
          @switch (game()) {
            @case ('sprouts') {
              <app-how-to-play game="sprouts" />
            }
            @case ('brussels') {
              <app-how-to-play game="brussels" />
            }
          }
          <a
            routerLink="/rules"
            [queryParams]="{ game: game() }"
            class="self-start px-1.5 py-2 text-body text-lime underline-offset-4 hover:text-chalk hover:underline focus-visible:outline-2 focus-visible:outline-chalk"
            (click)="overlays.close('info')"
          >
            {{ 'info.fullRules' | translate }}
          </a>
        </div>
      </section>
    }
  `,
})
export class InfoPanel {
  protected readonly overlays = inject(OverlayStack);
  protected readonly game = inject(InfoPanelState).game;
}
