import { Location } from '@angular/common';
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
  private readonly location = inject(Location);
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
    const page = this.router.url.split(/[?#]/)[0];
    if (page === '/game') {
      this.leaveGame.ask();
    } else if (page === '/') {
      this.platform.exitApp();
    } else {
      this.location.back();
    }
  }
}
