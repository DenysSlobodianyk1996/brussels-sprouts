import { AppDriver } from '../testing/app-driver';

describe('Language', () => {
  beforeEach(() => localStorage.clear());

  it('the language menu lists the six languages by native name and marks the current one', async () => {
    const app = await AppDriver.boot();

    await app.tap('Language');

    expect(app.controlsIn('menu', 'Language')).toEqual([
      'English',
      'Українська',
      'Deutsch',
      'Français',
      'Italiano',
      'Español',
    ]);
    expect(app.isChecked('English')).toBe(true);
    expect(app.isChecked('Deutsch')).toBe(false);
  });

  it('picking a language closes the menu and changes every string at once', async () => {
    const app = await AppDriver.boot();

    await app.tap('Language');
    await app.tap('Українська');

    expect(app.hasRole('menu', 'Мова')).toBe(false);
    expect(app.heading).toBe('Паростки та Брюссельська капуста');
    expect(app.hasControl('Почати')).toBe(true);
    expect(app.hasControl('Мова')).toBe(true);

    await app.tap('Почати');

    expect(app.heading).toBe('Нова гра');
    expect(app.hasControl('Грати')).toBe(true);
  });

  it('remembers the chosen language after a reload', async () => {
    const first = await AppDriver.boot();
    await first.tap('Language');
    await first.tap('Français');

    const app = await first.reload();

    expect(app.hasControl('Commencer')).toBe(true);
    await app.tap('Langue');
    expect(app.isChecked('Français')).toBe(true);
  });
});
