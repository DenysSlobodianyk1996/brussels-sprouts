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

    // Welcome has been seen, so the reload opens New game, in French.
    expect(app.heading).toBe('Nouvelle partie');
    await app.tap('Langue');
    expect(app.isChecked('Français')).toBe(true);
  });

  it("the page's language attribute and title follow the chosen language", async () => {
    const app = await AppDriver.boot();

    expect(app.documentLanguage).toBe('en');
    expect(app.documentTitle).toBe('Brussels Sprouts');

    await app.tap('Language');
    await app.tap('Українська');

    expect(app.documentLanguage).toBe('uk');
    expect(app.documentTitle).toBe('Брюссельська капуста');
  });

  describe('first visit', () => {
    afterEach(() => vi.restoreAllMocks());

    const deviceSpeaks = (...languages: string[]) =>
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);

    it('opens in the device language when it is one of the six', async () => {
      deviceSpeaks('de-AT', 'en-US');

      const app = await AppDriver.boot();

      expect(app.hasControl('Starten')).toBe(true);
    });

    it('opens in English when the device language is not one of the six', async () => {
      deviceSpeaks('pl-PL', 'ja');

      const app = await AppDriver.boot();

      expect(app.hasControl('Start')).toBe(true);
    });

    it('a remembered choice wins over the device language', async () => {
      deviceSpeaks('es-ES');
      const first = await AppDriver.boot();
      await first.tap('Idioma');
      await first.tap('Italiano');

      const app = await first.reload();

      expect(app.heading).toBe('Nuova partita');
    });
  });
});
