import { AppDriver } from '../testing/app-driver';
import { seedGameInProgress } from '../testing/game-in-progress';

describe('Game menu', () => {
  beforeEach(() => localStorage.clear());

  it('the menu on the Game screen offers New game, Language, How to play and Leave game', async () => {
    const app = await AppDriver.boot({ url: '/game' });

    await app.tap('Menu');

    expect(app.controlsIn('menu', 'Menu')).toEqual([
      'New game',
      'Language',
      'How to play',
      'Leave game',
    ]);
  });

  it('New game opens the New game sheet', async () => {
    const app = await AppDriver.boot({ url: '/game' });
    await app.tap('Menu');

    await app.tapIn('menu', 'Menu', 'New game');

    expect(app.path).toBe('/new');
    expect(app.heading).toBe('New game');
    expect(app.hasRole('menu', 'Menu')).toBe(false);
  });

  describe('Language', () => {
    it('shows the six languages inside the menu sheet, and a choice applies at once and closes it', async () => {
      const app = await AppDriver.boot({ url: '/game' });
      await app.tap('Menu');

      await app.tapIn('menu', 'Menu', 'Language');

      expect(app.hasRole('menu', 'Menu')).toBe(false);
      expect(app.controlsIn('menu', 'Language')).toEqual([
        'Back to the menu',
        'English',
        'Українська',
        'Deutsch',
        'Français',
        'Italiano',
        'Español',
      ]);
      expect(app.isChecked('English')).toBe(true);
      expect(app.focused).toBe('English');

      await app.tap('Deutsch');

      expect(app.hasRole('menu', 'Sprache')).toBe(false);
      expect(app.hasRole('menu', 'Menü')).toBe(false);
      expect(app.path).toBe('/game');
      expect(app.documentLanguage).toBe('de');
      expect(app.focused).toBe('Menü');
    });

    it.each([
      ['the back row', (app: AppDriver) => app.tap('Back to the menu')],
      ['Escape', (app: AppDriver) => app.press('Escape')],
    ])('%s returns to the menu items', async (_, back) => {
      const app = await AppDriver.boot({ url: '/game' });
      await app.tap('Menu');
      await app.tapIn('menu', 'Menu', 'Language');

      await back(app);

      expect(app.controlsIn('menu', 'Menu')).toEqual([
        'New game',
        'Language',
        'How to play',
        'Leave game',
      ]);
      expect(app.focused).toBe('Language');

      await app.press('Escape');

      expect(app.hasRole('menu', 'Menu')).toBe(false);
      expect(app.focused).toBe('Menu');
    });

    it('an outside tap closes the whole sheet and keeps the language', async () => {
      const app = await AppDriver.boot({ url: '/game' });
      await app.tap('Menu');
      await app.tapIn('menu', 'Menu', 'Language');

      await app.tapOutside();

      expect(app.hasRole('menu', 'Language')).toBe(false);
      expect(app.hasRole('menu', 'Menu')).toBe(false);
      expect(app.documentLanguage).toBe('en');
    });

    it('opens on the menu items again next time', async () => {
      const app = await AppDriver.boot({ url: '/game' });
      await app.tap('Menu');
      await app.tapIn('menu', 'Menu', 'Language');
      await app.tapOutside();

      await app.tap('Menu');

      expect(app.hasRole('menu', 'Menu')).toBe(true);
    });
  });

  it('How to play opens the info panel on the Game being played', async () => {
    const app = await AppDriver.boot({ url: '/new' });
    await app.choose('Game', 'Brussels Sprouts');
    await app.tap('Play');
    await app.tap('Menu');

    await app.tapIn('menu', 'Menu', 'How to play');

    expect(app.hasRole('menu', 'Menu')).toBe(false);
    expect(app.hasRole('dialog', 'How to play')).toBe(true);
    expect(app.isSelected('Brussels Sprouts')).toBe(true);

    await app.press('Escape');

    expect(app.hasRole('dialog', 'How to play')).toBe(false);
    expect(app.focused).toBe('Menu');
  });

  describe('Leave game', () => {
    it('asks first, warning that unfinished games do not go into History', async () => {
      const app = await AppDriver.boot({ url: '/game' });
      await app.tap('Menu');

      await app.tapIn('menu', 'Menu', 'Leave game');

      expect(app.hasRole('menu', 'Menu')).toBe(false);
      expect(app.hasRole('alertdialog', 'Leave this game?')).toBe(true);
      expect(app.shows("Unfinished games don't go into history.")).toBe(true);
      expect(app.controlsIn('alertdialog', 'Leave this game?')).toEqual([
        'Keep playing',
        'Leave game',
      ]);
      expect(app.focused).toBe('Keep playing');
      expect(app.path).toBe('/game');
    });

    it.each([
      ['Keep playing', (app: AppDriver) => app.tap('Keep playing')],
      ['Escape', (app: AppDriver) => app.press('Escape')],
      ['an outside tap', (app: AppDriver) => app.tapOutside()],
    ])('%s returns to the board unchanged', async (_, keep) => {
      seedGameInProgress();
      let app = await AppDriver.boot({ url: '/game' });
      await app.tap('Menu');
      await app.tapIn('menu', 'Menu', 'Leave game');

      await keep(app);

      expect(app.hasRole('alertdialog', 'Leave this game?')).toBe(false);
      expect(app.path).toBe('/game');
      expect(app.hasRole('img', 'Game board')).toBe(true);
      expect(app.focused).toBe('Menu');

      app = await app.visit('/');
      expect(app.hasControl('Resume')).toBe(true);
    });

    it('confirming gives up the game in progress and shows Welcome without Resume', async () => {
      seedGameInProgress();
      let app = await AppDriver.boot();
      await app.tap('Resume');
      await app.tap('Menu');
      await app.tapIn('menu', 'Menu', 'Leave game');

      await app.tapIn('alertdialog', 'Leave this game?', 'Leave game');

      expect(app.path).toBe('/');
      expect(app.hasRole('alertdialog', 'Leave this game?')).toBe(false);
      expect(app.hasControl('Resume')).toBe(false);
      expect(app.hasControl('Start')).toBe(true);

      app = await app.visit('/');
      expect(app.hasControl('Resume')).toBe(false);
    });

    it("is in the player's language", async () => {
      const app = await AppDriver.boot({ url: '/game' });
      await app.tap('Menu');
      await app.tapIn('menu', 'Menu', 'Language');
      await app.tap('Українська');
      await app.tap('Меню');

      await app.tapIn('menu', 'Меню', 'Вийти з гри');

      expect(app.hasRole('alertdialog', 'Вийти з цієї гри?')).toBe(true);
      expect(app.shows('Незавершені ігри не потрапляють в історію.')).toBe(true);
    });
  });
});
