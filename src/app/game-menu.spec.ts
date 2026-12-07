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

  it('Language opens the language menu in place of the game menu, and a choice applies at once', async () => {
    const app = await AppDriver.boot({ url: '/game' });
    await app.tap('Menu');

    await app.tapIn('menu', 'Menu', 'Language');

    expect(app.hasRole('menu', 'Menu')).toBe(false);
    expect(app.hasRole('menu', 'Language')).toBe(true);
    expect(app.focused).toBe('English');

    await app.tap('Deutsch');

    expect(app.hasRole('menu', 'Language')).toBe(false);
    expect(app.path).toBe('/game');
    expect(app.hasControl('Menü')).toBe(true);
    expect(app.focused).toBe('Menü');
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
