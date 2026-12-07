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
});
