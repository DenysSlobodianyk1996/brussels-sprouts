import { AppDriver } from '../testing/app-driver';
import { FakePlatform } from '../testing/fake-platform';

describe('Android back button', () => {
  let android: FakePlatform;

  beforeEach(() => {
    localStorage.clear();
    android = new FakePlatform();
  });

  function boot(url: string): Promise<AppDriver> {
    return AppDriver.boot({ url, providers: [android.provider] });
  }

  it('closes the top overlay first, one per press', async () => {
    const app = await boot('/game');
    await app.tap('Menu');
    await app.tapIn('menu', 'Menu', 'How to play');

    await app.pressBack();

    expect(app.hasRole('dialog', 'How to play')).toBe(false);
    expect(app.path).toBe('/game');
    expect(app.hasRole('alertdialog', 'Leave this game?')).toBe(false);
    expect(android.exited).toBe(false);
  });
});
