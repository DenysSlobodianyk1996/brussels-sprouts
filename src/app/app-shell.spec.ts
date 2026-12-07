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
});
