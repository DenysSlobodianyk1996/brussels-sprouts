import { DestroyRef, Injectable, inject } from '@angular/core';

import { OverlayStack } from '../ui/overlay-stack';
import { PlatformAdapter } from './platform-adapter';

/** What Android's hardware back button does in the app. */
@Injectable({ providedIn: 'root' })
export class HardwareBack {
  private readonly platform = inject(PlatformAdapter);
  private readonly overlays = inject(OverlayStack);
  private readonly destroyRef = inject(DestroyRef);

  /** Starts listening; called once at app start. */
  start(): void {
    const stop = this.platform.onBackButton(() => this.press());
    this.destroyRef.onDestroy(stop);
  }

  private press(): void {
    this.overlays.closeTop();
  }
}
