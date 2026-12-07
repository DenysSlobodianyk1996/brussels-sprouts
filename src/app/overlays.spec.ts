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
});
