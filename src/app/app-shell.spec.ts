import { AppDriver } from '../testing/app-driver';

describe('App shell', () => {
  it('opens on Welcome with a Start button', async () => {
    const app = await AppDriver.boot();

    expect(app.path).toBe('/');
    expect(app.heading).toBe('Sprouts & Brussels Sprouts');
    expect(app.hasControl('Start')).toBe(true);
  });

  it('Start opens the New game sheet with Play', async () => {
    const app = await AppDriver.boot();

    await app.tap('Start');

    expect(app.path).toBe('/new');
    expect(app.heading).toBe('New game');
    expect(app.hasControl('Play')).toBe(true);
  });

  it('walks Welcome → Start → Play to the Game screen with an empty board', async () => {
    const app = await AppDriver.boot();

    await app.tap('Start');
    await app.tap('Play');

    expect(app.path).toBe('/game');
    expect(app.hasRole('img', 'Game board')).toBe(true);
    expect(app.hasControl('Play')).toBe(false);
  });
});
