import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-welcome-page',
  imports: [TranslatePipe],
  template: `
    <main class="safe-area mx-auto flex min-h-dvh max-w-md flex-col gap-3 px-4 pt-6 pb-4">
      <h1 class="font-hand text-hero leading-[0.95] font-bold">{{ 'welcome.title' | translate }}</h1>
      <p class="text-sm text-chalk-dim">{{ 'welcome.pitch' | translate }}</p>
      <button type="button" class="btn-primary mt-auto">
        {{ 'welcome.start' | translate }}
      </button>
    </main>
  `,
})
export class WelcomePage {}
