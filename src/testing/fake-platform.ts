import { Provider } from '@angular/core';

import { PlatformAdapter } from '../app/platform/platform-adapter';

/**
 * Stands in for the Android app in tests: reports native, lets a test press the hardware back
 * button, and records whether the app asked to exit. Pass `fake.provider` to `AppDriver.boot`.
 */
export class FakePlatform extends PlatformAdapter {
  readonly isNative: boolean;
  /** True once the app asked Android to close it. */
  exited = false;
  private handlers: (() => void)[] = [];

  constructor(options: { native?: boolean } = {}) {
    super();
    this.isNative = options.native ?? true;
  }

  get provider(): Provider {
    return { provide: PlatformAdapter, useValue: this };
  }

  onBackButton(handler: () => void): () => void {
    this.handlers.push(handler);
    return () => (this.handlers = this.handlers.filter((h) => h !== handler));
  }

  exitApp(): void {
    this.exited = true;
  }

  /** The hardware back button, as Android delivers it (only when the app listens). */
  pressBack(): void {
    for (const handler of this.handlers) {
      handler();
    }
  }
}
