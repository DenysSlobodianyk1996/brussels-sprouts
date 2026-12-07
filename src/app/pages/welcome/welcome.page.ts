import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { ReturningPlayer } from '../../launch/launch';
import { LanguageButton } from '../../ui/language-button';

@Component({
  selector: 'app-welcome-page',
  imports: [LanguageButton, RouterLink, TranslatePipe],
  template: `
    <main class="safe-area relative mx-auto flex min-h-dvh max-w-md flex-col gap-3 px-4 pt-6 pb-4">
      <app-language-button
        class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] right-3"
      />
      <h1 class="pr-12 font-hand text-hero leading-[0.95] font-bold">
        {{ 'welcome.title' | translate }}
      </h1>
      <p class="text-body text-chalk-dim">{{ 'welcome.pitch' | translate }}</p>
      <a routerLink="/new" class="btn-primary mt-auto" (click)="returning.markReturning()">{{
        'welcome.start' | translate
      }}</a>
    </main>
  `,
})
export class WelcomePage {
  protected readonly returning = inject(ReturningPlayer);
}
