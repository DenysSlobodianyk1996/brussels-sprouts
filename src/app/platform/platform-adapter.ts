import { Injectable } from '@angular/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

/**
 * The only boundary between the app and Capacitor: whether this is the Android app, the hardware
 * back button, and closing the app. On the web it reports not-native and does nothing else.
 * Tests provide a fake (`src/testing/fake-platform.ts`).
 */
@Injectable({ providedIn: 'root', useFactory: () => createPlatformAdapter() })
export abstract class PlatformAdapter {
  /** True inside the Android app, false in a browser. */
  abstract readonly isNative: boolean;

  /**
   * Calls `handler` on every press of the hardware back button. While subscribed, Android's own
   * back handling is off. Returns a function that unsubscribes.
   */
  abstract onBackButton(handler: () => void): () => void;

  /** Closes the app (only from a back button press). */
  abstract exitApp(): void;
}

class WebPlatform extends PlatformAdapter {
  readonly isNative = false;

  onBackButton(): () => void {
    return () => undefined;
  }

  exitApp(): void {
    // A browser tab is closed by the player, not by the app.
  }
}

class NativePlatform extends PlatformAdapter {
  readonly isNative = true;

  onBackButton(handler: () => void): () => void {
    const listener = CapacitorApp.addListener('backButton', () => handler());
    return () => void listener.then((handle) => handle.remove());
  }

  exitApp(): void {
    void CapacitorApp.exitApp();
  }
}

function createPlatformAdapter(): PlatformAdapter {
  return Capacitor.isNativePlatform() ? new NativePlatform() : new WebPlatform();
}
