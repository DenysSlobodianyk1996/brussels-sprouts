import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { ChalkBoard } from '../../ui/chalk-board';

/** New game sheet over an empty board. Placeholder: the settings arrive with their own ticket. */
@Component({
  selector: 'app-new-game-page',
  imports: [ChalkBoard, RouterLink, TranslatePipe],
  template: `
    <app-chalk-board class="fixed inset-0 opacity-60" />
    <main
      class="fixed inset-x-0 bottom-0 mx-auto flex max-w-md flex-col gap-3 rounded-t-sheet bg-sheet px-4 pt-3 pb-[max(var(--space-4),env(safe-area-inset-bottom))]"
    >
      <div class="h-1 w-10 self-center rounded-pill bg-handle" aria-hidden="true"></div>
      <h1 class="font-hand text-h1 leading-none font-bold">{{ 'newGame.title' | translate }}</h1>
      <a routerLink="/game" class="btn-primary mt-3">{{ 'newGame.play' | translate }}</a>
    </main>
  `,
})
export class NewGamePage {}
