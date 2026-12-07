import { AppDriver } from '../testing/app-driver';

/** The overlay stack, seen through its first overlay: the language menu. */
describe('Overlays', () => {
  beforeEach(() => localStorage.clear());

  it('Escape closes the open overlay and changes nothing', async () => {
    const app = await AppDriver.boot();
    await app.tap('Language');

    await app.press('Escape');

    expect(app.hasRole('menu', 'Language')).toBe(false);
    expect(app.hasControl('Start')).toBe(true);
  });

  it('a tap outside closes the open overlay and changes nothing', async () => {
    const app = await AppDriver.boot();
    await app.tap('Language');

    await app.tapOutside();

    expect(app.hasRole('menu', 'Language')).toBe(false);
    expect(app.path).toBe('/');
    expect(app.documentLanguage).toBe('en');
  });

  it('tapping the button that opened an overlay again closes it', async () => {
    const app = await AppDriver.boot();
    await app.tap('Language');

    await app.tap('Language');

    expect(app.hasRole('menu', 'Language')).toBe(false);
  });
});
