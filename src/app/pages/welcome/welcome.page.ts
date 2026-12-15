import { Component, computed, inject, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { GameInProgress } from '../../game-in-progress/game-in-progress';
import { ReturningPlayer } from '../../launch/launch';
import { NewGameSettings } from '../../settings/new-game-settings';
import { ChalkBoard } from '../../ui/chalk-board';
import { HowToPlayTabs } from '../../ui/how-to-play-tabs';
import { InfoButton } from '../../ui/info-panel';
import { LanguageButton } from '../../ui/language-button';

/**
 * Welcome: the introduction and Start on a first visit (screen 1), or the game in progress as a
 * card with Resume and New game (screen 2).
 */
@Component({
  selector: 'app-welcome-page',
  imports: [ChalkBoard, HowToPlayTabs, InfoButton, LanguageButton, RouterLink, TranslatePipe],
  template: `
    <main
      class="safe-area relative mx-auto flex min-h-dvh max-w-md flex-col gap-3 pt-[max(var(--space-6),env(safe-area-inset-top))]"
    >
      <div
        class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] right-[max(var(--space-3),env(safe-area-inset-right))] flex gap-2"
      >
        <app-language-button />
        <app-info-button [game]="infoGame()" />
      </div>
      @if (inProgress.record(); as saved) {
        <h1 class="pr-24 font-hand text-hero leading-[0.95] font-bold">
          {{ 'welcome.back' | translate }}
        </h1>
        <section class="flex flex-col gap-2 rounded-card bg-board p-3">
          @let vsComputer = 'computer' in saved.player2;
          @let game =
            (saved.game === 'sprouts' ? 'newGame.sprouts' : 'newGame.brussels') | translate;
          @let player1 =
            saved.player1.name.trim() ||
            ((vsComputer ? 'newGame.you' : 'newGame.player1') | translate);
          @let player2 =
            'computer' in saved.player2
              ? ('newGame.computer' | translate)
              : saved.player2.name.trim() || ('newGame.player2' | translate);
          <!-- The move about to be played, as the Game screen's move label counts it. -->
          <p class="text-meta text-muted">
            {{
              'welcome.inProgress' | translate: { game, player1, player2, move: saved.moves + 1 }
            }}
          </p>
          <app-chalk-board class="h-44 rounded-input" [label]="'welcome.unfinished' | translate" />
          <a routerLink="/game" class="btn-primary">{{ 'welcome.resume' | translate }}</a>
        </section>
        <a routerLink="/new" class="btn-secondary">{{ 'welcome.newGame' | translate }}</a>
      } @else {
        <h1 class="pr-24 font-hand text-hero leading-[0.95] font-bold">
          {{ 'welcome.title' | translate }}
        </h1>
        <p class="text-body text-chalk-dim">{{ 'welcome.pitch' | translate }}</p>
        <app-how-to-play-tabs idPrefix="welcome-tab" [(game)]="howToGame" />
        <a routerLink="/new" class="btn-primary mt-auto">{{ 'welcome.start' | translate }}</a>
      }
    </main>
  `,
})
export class WelcomePage {
  /** Seeing Welcome once is enough: from the next launch on, the app opens on New game. */
  constructor() {
    inject(ReturningPlayer).markReturning();
  }

  protected readonly inProgress = inject(GameInProgress);
  private readonly selectedGame = inject(NewGameSettings).game;

  /** The How to play tab shown on a first visit: starts on the Game selected for New game. */
  protected readonly howToGame = linkedSignal(() => this.selectedGame());

  /** The info panel opens on the game in progress, else on the Game selected for New game. */
  protected readonly infoGame = computed(
    () => this.inProgress.record()?.game ?? this.selectedGame(),
  );
}
