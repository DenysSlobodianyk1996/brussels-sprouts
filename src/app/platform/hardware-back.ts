import { Location } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { LeaveGame } from '../ui/leave-dialog';
import { OverlayStack } from '../ui/overlay-stack';
import { PlatformAdapter } from './platform-adapter';

/** Where back leads from a page opened with no app page before it (the same as its Back button). */
const PARENT: Record<string, string> = { '/history': '/new' };

/**
 * What Android's hardware back button does, in order: close the top overlay; on the Game screen
 * ask to leave; on Welcome close the app; otherwise close the New game sheet or go back one page.
 */
@Injectable({ providedIn: 'root' })
export class HardwareBack {
  private readonly platform = inject(PlatformAdapter);
  private readonly overlays = inject(OverlayStack);
  private readonly leaveGame = inject(LeaveGame);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * How many app pages lie behind the open one in the WebView's history. At 0, `Location.back()`
   * would leave the app (or do nothing), so back goes to the page's parent instead.
   */
  private pagesBehind = 0;

  /** Starts listening; called once at app start, before the first navigation. */
  start(): void {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.countPage());
    const stop = this.platform.onBackButton(() => this.press());
    this.destroyRef.onDestroy(stop);
  }

  private countPage(): void {
    const navigation = this.router.lastSuccessfulNavigation();
    if (!navigation?.previousNavigation) {
      // The page the app opened on (its first navigation replaces the WebView's entry): none behind.
      this.pagesBehind = 0;
    } else if (navigation.trigger === 'popstate') {
      this.pagesBehind = Math.max(0, this.pagesBehind - 1);
    } else if (!navigation.extras.replaceUrl && !navigation.extras.skipLocationChange) {
      this.pagesBehind++;
    }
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
    } else if (this.pagesBehind > 0) {
      this.location.back();
    } else {
      void this.router.navigateByUrl(PARENT[page] ?? '/', { replaceUrl: true });
    }
  }
}
