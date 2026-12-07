import { EnvironmentProviders, InjectionToken, Provider, inject, isDevMode } from '@angular/core';
import { SwRegistrationOptions, provideServiceWorker } from '@angular/service-worker';

import { PlatformAdapter } from '../platform/platform-adapter';

/**
 * The single switch for the service worker that makes the web app work offline.
 * On by default in production web builds, off in development.
 * Inside the Android app it never registers (see `provideOfflineCache`).
 */
export const SERVICE_WORKER_ENABLED = new InjectionToken<boolean>('SERVICE_WORKER_ENABLED', {
  providedIn: 'root',
  factory: () => !isDevMode(),
});

/**
 * Registers `ngsw-worker.js` (built from `ngsw-config.json`) when the switch is on, except inside
 * the Android app: its assets already ship in the APK, and a cached bundle would outlive updates.
 */
export function provideOfflineCache(): (Provider | EnvironmentProviders)[] {
  return [
    provideServiceWorker('ngsw-worker.js'),
    {
      provide: SwRegistrationOptions,
      useFactory: (): SwRegistrationOptions => ({
        enabled: inject(SERVICE_WORKER_ENABLED) && !inject(PlatformAdapter).isNative,
        registrationStrategy: 'registerWhenStable:30000',
      }),
    },
  ];
}
