import { DestroyRef, Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

import { LeaveGame } from '../ui/leave-dialog';
import { OverlayStack } from '../ui/overlay-stack';
import { PlatformAdapter } from './platform-adapter';

/** What Android's hardware back button does in the app. */
@Injectable({ providedIn: 'root' })
export class HardwareBack {
  private readonly platform = inject(PlatformAdapter);
  private readonly overlays = inject(OverlayStack);
  private readonly leaveGame = inject(LeaveGame);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Starts listening; called once at app start. */
  start(): void {
    const stop = this.platform.onBackButton(() => this.press());
    this.destroyRef.onDestroy(stop);
  }

  private press(): void {
    if (this.overlays.closeTop()) {
      return;
    }
    if (this.page() === '/game') {
      this.leaveGame.ask();
    }
  }

  /** The open page's path, without query or fragment. */
  private page(): string {
    return this.router.parseUrl(this.router.url).root.children['primary']
      ? '/' + this.router.parseUrl(this.router.url).root.children['primary'].segments.join('/')
      : '/';
  }
}
