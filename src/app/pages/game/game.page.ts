import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { ChalkBoard } from '../../ui/chalk-board';

/** The Game screen: a full-bleed chalk board. Empty until the Game feature draws on it. */
@Component({
  selector: 'app-game-page',
  imports: [ChalkBoard, TranslatePipe],
  template: `
    <main class="fixed inset-0">
      <app-chalk-board class="size-full" [label]="'game.board' | translate" />
    </main>
  `,
})
export class GamePage {}
