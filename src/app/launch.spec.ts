import { AppDriver } from '../testing/app-driver';

describe('Launch', () => {
  beforeEach(() => localStorage.clear());

  it('opens a first visit on Welcome', async () => {
    const app = await AppDriver.boot();

    expect(app.path).toBe('/');
    expect(app.hasControl('Start')).toBe(true);
  });

  it('sends a returning player who has pressed Start before straight to New game', async () => {
    let app = await AppDriver.boot();
    await app.tap('Start');
    await app.tap('Play');

    app = await app.reload({ url: '/' });

    expect(app.path).toBe('/new');
    expect(app.heading).toBe('New game');
  });

  it('keeps showing Welcome to a player who never pressed Start', async () => {
    let app = await AppDriver.boot();

    app = await app.reload();

    expect(app.path).toBe('/');
    expect(app.hasControl('Start')).toBe(true);
  });
});
