import { AppDriver } from '../testing/app-driver';
import { FakePlatform } from '../testing/fake-platform';
import { SERVICE_WORKER_ENABLED } from './offline/service-worker';

describe('Offline web app', () => {
  let register: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    register = vi.fn(() => Promise.resolve({}));
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register, addEventListener: vi.fn(), removeEventListener: vi.fn() },
    });
  });

  afterEach(() => {
    delete (navigator as { serviceWorker?: unknown }).serviceWorker;
  });

  it('registers the service worker that caches the app for offline use', async () => {
    await AppDriver.boot({ providers: [{ provide: SERVICE_WORKER_ENABLED, useValue: true }] });

    expect(register).toHaveBeenCalledWith('ngsw-worker.js', expect.anything());
  });

  it('does not register the service worker when the switch is off', async () => {
    await AppDriver.boot({ providers: [{ provide: SERVICE_WORKER_ENABLED, useValue: false }] });

    expect(register).not.toHaveBeenCalled();
  });

  it('does not register the service worker inside the Android app, whose assets ship in the APK', async () => {
    await AppDriver.boot({
      providers: [{ provide: SERVICE_WORKER_ENABLED, useValue: true }, new FakePlatform().provider],
    });

    expect(register).not.toHaveBeenCalled();
  });

  it('keeps the service worker off in development builds', async () => {
    await AppDriver.boot();

    expect(register).not.toHaveBeenCalled();
  });
});
