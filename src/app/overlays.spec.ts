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

  it('moves focus into the open overlay, onto the current choice', async () => {
    const app = await AppDriver.boot();

    await app.tap('Language');

    expect(app.focused).toBe('English');
  });

  it('keeps focus inside the open overlay: Tab wraps from the last control to the first and back', async () => {
    const app = await AppDriver.boot();
    await app.tap('Language');

    await app.press('Tab');
    expect(app.focused).toBe('Українська');

    await app.press('Tab', { shift: true });
    await app.press('Tab', { shift: true });
    expect(app.focused).toBe('Español');

    await app.press('Tab');
    expect(app.focused).toBe('English');
  });

  it('arrow keys move through a menu, wrapping at the ends', async () => {
    const app = await AppDriver.boot();
    await app.tap('Language');

    await app.press('ArrowDown');
    expect(app.focused).toBe('Українська');

    await app.press('ArrowUp');
    await app.press('ArrowUp');
    expect(app.focused).toBe('Español');
  });

  it.each([
    ['Escape', (app: AppDriver) => app.press('Escape')],
    ['an outside tap', (app: AppDriver) => app.tapOutside()],
    ['a selection', (app: AppDriver) => app.tap('English')],
  ])('returns focus to the control that opened it when closed by %s', async (_, close) => {
    const app = await AppDriver.boot();
    await app.tap('Language');

    await close(app);

    expect(app.focused).toBe('Language');
  });

  it('tapping the button that opened an overlay again closes it', async () => {
    const app = await AppDriver.boot();
    await app.tap('Language');

    await app.tap('Language');

    expect(app.hasRole('menu', 'Language')).toBe(false);
  });
});
