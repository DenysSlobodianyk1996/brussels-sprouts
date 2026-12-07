import { EnvironmentProviders, InjectionToken, Provider, inject, isDevMode } from '@angular/core';
import { SwRegistrationOptions, provideServiceWorker } from '@angular/service-worker';

/**
 * The single switch for the service worker that makes the web app work offline.
 * On by default in production web builds, off in development.
 * Inside the Android app the assets already ship in the APK, so the Android
 * shell overrides this token to turn the service worker off there.
 */
export const SERVICE_WORKER_ENABLED = new InjectionToken<boolean>('SERVICE_WORKER_ENABLED', {
  providedIn: 'root',
  factory: () => !isDevMode(),
});

/** Registers `ngsw-worker.js` (built from `ngsw-config.json`) when the switch is on. */
export function provideOfflineCache(): (Provider | EnvironmentProviders)[] {
  return [
    provideServiceWorker('ngsw-worker.js'),
    {
      provide: SwRegistrationOptions,
      useFactory: (): SwRegistrationOptions => ({
        enabled: inject(SERVICE_WORKER_ENABLED),
        registrationStrategy: 'registerWhenStable:30000',
      }),
    },
  ];
}
