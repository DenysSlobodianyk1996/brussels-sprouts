import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { NewGameSettings } from '../../settings/new-game-settings';
import { HowToPlay } from '../../ui/how-to-play';
import { InfoButton } from '../../ui/info-panel';
import { LanguageButton } from '../../ui/language-button';

@Component({
  selector: 'app-welcome-page',
  imports: [HowToPlay, InfoButton, LanguageButton, RouterLink, TranslatePipe],
  template: `
    <main class="safe-area relative mx-auto flex min-h-dvh max-w-md flex-col gap-3 px-4 pt-6 pb-4">
      <div class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] right-3 flex gap-2">
        <app-language-button />
        <app-info-button [game]="selectedGame()" />
      </div>
      <h1 class="pr-24 font-hand text-hero leading-[0.95] font-bold">
        {{ 'welcome.title' | translate }}
      </h1>
      <p class="text-body text-chalk-dim">{{ 'welcome.pitch' | translate }}</p>
      <app-how-to-play game="sprouts" />
      <a routerLink="/new" class="btn-primary mt-auto">{{ 'welcome.start' | translate }}</a>
    </main>
  `,
})
export class WelcomePage {
  /** The Game selected for New game: the info panel opens on its tab. */
  protected readonly selectedGame = inject(NewGameSettings).game;
}
