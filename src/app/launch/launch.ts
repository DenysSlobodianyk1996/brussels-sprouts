import { Injectable, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { GameInProgress } from '../game-in-progress/game-in-progress';

const RETURNING_KEY = 'returningPlayer';

/** Remembers whether the player has seen Welcome before, so later launches skip the introduction. */
@Injectable({ providedIn: 'root' })
export class ReturningPlayer {
  get isReturning(): boolean {
    try {
      return localStorage.getItem(RETURNING_KEY) === 'true';
    } catch {
      return false;
    }
  }

  markReturning(): void {
    try {
      localStorage.setItem(RETURNING_KEY, 'true');
    } catch {
      // Storage unavailable: the player sees Welcome again next time.
    }
  }
}

/**
 * Launch rules for Welcome (spec #5): only the navigation that opens the app is redirected, so going
 * back to Welcome from inside the app always shows it. A game in progress opens on Welcome (Resume);
 * otherwise a player who has seen Welcome before opens on New game.
 */
export const launchGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (router.navigated) {
    return true;
  }
  if (inject(GameInProgress).record()) {
    return true;
  }
  return inject(ReturningPlayer).isReturning ? router.parseUrl('/new') : true;
};
