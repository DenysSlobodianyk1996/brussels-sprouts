import { AppDriver } from '../testing/app-driver';
import { FakePlatform } from '../testing/fake-platform';
import { seedGameInProgress } from '../testing/game-in-progress';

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

  it("in the game menu's language list returns to the menu items first", async () => {
    const app = await boot('/game');
    await app.tap('Menu');
    await app.tapIn('menu', 'Menu', 'Language');

    await app.pressBack();

    expect(app.hasRole('menu', 'Menu')).toBe(true);
    expect(app.hasRole('menu', 'Language')).toBe(false);

    await app.pressBack();

    expect(app.hasRole('menu', 'Menu')).toBe(false);
    expect(app.hasRole('alertdialog', 'Leave this game?')).toBe(false);
    expect(app.path).toBe('/game');
  });

  it('on the Game screen asks to leave instead of quitting the game', async () => {
    seedGameInProgress();
    const app = await boot('/game');

    await app.pressBack();

    expect(app.hasRole('alertdialog', 'Leave this game?')).toBe(true);
    expect(app.path).toBe('/game');

    await app.pressBack();

    expect(app.hasRole('alertdialog', 'Leave this game?')).toBe(false);
    expect(app.path).toBe('/game');
    expect(app.hasRole('img', 'Game board')).toBe(true);
    expect(android.exited).toBe(false);
  });

  it('with no overlay open closes the New game sheet and goes back one page at a time', async () => {
    const app = await boot('/');
    await app.tap('Start');
    await app.tap('Recent games');
    await app.tap('All games (0)');
    expect(app.heading).toBe('History');

    await app.pressBack();

    expect(app.path).toBe('/new');
    expect(app.heading).toBe('New game');

    await app.pressBack();

    expect(app.path).toBe('/');
    expect(app.heading).toBe('Sprouts & Brussels Sprouts');
    expect(android.exited).toBe(false);

    await app.pressBack();

    expect(android.exited).toBe(true);
  });

  it.each([
    ['the New game sheet', '/new', '/'],
    ['the History page', '/history', '/new'],
    ['the rules page', '/rules?game=brussels', '/'],
  ])(
    'on %s opened with no page before it, leads where its Back button does',
    async (_, url, to) => {
      const app = await boot(url);

      await app.pressBack();

      expect(app.path).toBe(to);
      expect(android.exited).toBe(false);
    },
  );

  it('after the returning player opens straight onto the sheet, back leads to Welcome, then closes the app', async () => {
    localStorage.setItem('returningPlayer', 'true');
    const app = await boot('/');
    expect(app.path).toBe('/new');

    await app.pressBack();

    expect(app.path).toBe('/');
    expect(android.exited).toBe(false);

    await app.pressBack();

    expect(android.exited).toBe(true);
  });

  it('counts the page the app opened on: back from the next page returns to it', async () => {
    seedGameInProgress();
    const app = await boot('/game');
    await app.tap('How to play');
    await app.tap('Full rules');
    expect(app.heading).toBe('Rules');

    await app.pressBack();

    expect(app.path).toBe('/game');
    expect(app.hasRole('img', 'Game board')).toBe(true);
  });

  it('on Welcome closes the app', async () => {
    const app = await boot('/');

    await app.pressBack();

    expect(android.exited).toBe(true);
  });
});
