import { AppDriver } from '../testing/app-driver';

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
});
