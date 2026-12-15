import { Component, Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { GameBeingPlayed } from '../game-in-progress/game-being-played';
import { GameInProgress } from '../game-in-progress/game-in-progress';
import { Overlay, OverlayStack } from './overlay-stack';

/**
 * Leaving a game: asked first while it is unfinished. `ask()` opens the leave confirmation (the game
 * menu's Leave game, Android back on the Game screen), or leaves at once once the game is over;
 * `leave()` is its confirm.
 */
@Injectable({ providedIn: 'root' })
export class LeaveGame {
  private readonly overlays = inject(OverlayStack);
  private readonly inProgress = inject(GameInProgress);
  private readonly router = inject(Router);
  private readonly playing = inject(GameBeingPlayed);

  /**
   * Opens "Leave this game?" on top, in place of the game menu when `from` is it. Focus returns to
   * `opener` if the player keeps playing. A finished game has nothing to lose: it is left at once.
   * Either way the player lands on New game, ready for the next game.
   */
  ask(opener: HTMLElement | null = null, from: 'menu' | null = null): void {
    if (this.playing.over()) {
      if (from) {
        this.overlays.close(from);
      }
      void this.router.navigateByUrl('/new');
    } else if (from) {
      this.overlays.replace(from, 'leave');
    } else {
      this.overlays.open('leave', opener);
    }
  }

  /** Keep playing: closes the confirmation, the board is as it was. */
  keepPlaying(): void {
    this.overlays.close('leave');
  }

  /** Gives up the game in progress (it never reaches History) and opens New game for the next one. */
  leave(): void {
    this.overlays.close('leave');
    this.inProgress.clear();
    void this.router.navigateByUrl('/new');
  }
}

/** The leave confirmation (screen 14): "Leave this game?", the History warning, two choices. */
@Component({
  selector: 'app-leave-dialog',
  imports: [Overlay, TranslatePipe],
  template: `
    @if (overlays.isOpen('leave')) {
      <div class="fixed inset-0 z-10 bg-ground/60" aria-hidden="true"></div>
      <section
        appOverlay="leave"
        role="alertdialog"
        aria-modal="true"
        aria-describedby="leave-warning"
        [attr.aria-label]="'leave.title' | translate"
        class="fixed inset-x-4 top-1/4 z-20 mx-auto flex max-w-sm flex-col gap-2.5 rounded-sheet bg-sheet p-4.5"
      >
        <h2 class="font-hand text-h2 leading-none font-bold">{{ 'leave.title' | translate }}</h2>
        <p id="leave-warning" class="text-body text-chalk-dim">
          {{ 'leave.warning' | translate }}
        </p>
        <button type="button" class="btn-primary" (click)="leaving.keepPlaying()">
          {{ 'leave.keep' | translate }}
        </button>
        <button type="button" class="btn-danger" (click)="leaving.leave()">
          {{ 'leave.confirm' | translate }}
        </button>
      </section>
    }
  `,
})
export class LeaveDialog {
  protected readonly overlays = inject(OverlayStack);
  protected readonly leaving = inject(LeaveGame);
}
