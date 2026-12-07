import { AppDriver } from '../testing/app-driver';

const TABLET = { width: 1024, height: 768 };
const PHONE = { width: 390, height: 844 };
const PHONE_LANDSCAPE = { width: 844, height: 390 };

describe('Game screen on a tablet or in landscape', () => {
  beforeEach(() => localStorage.clear());

  it('puts a rail beside the board with the turn pill, both players and How to play', async () => {
    const app = await AppDriver.boot({ url: '/new', viewport: TABLET });
    await app.choose('Opponent', 'Friend');
    await app.type('Player 1', 'Olena');
    await app.type('Player 2', 'Taras');
    await app.tap('Play');

    expect(app.hasRole('complementary', 'Players and How to play')).toBe(true);
    expect(app.hasRole('img', 'Game board')).toBe(true);
    expect(app.turn).toEqual({ text: 'Olena, your move', colour: 'lime' });
    expect(app.players).toEqual([
      { name: 'Olena', colour: 'lime' },
      { name: 'Taras', colour: 'pink' },
    ]);
    expect(app.controlsIn('list', 'How to play steps')).toContain('Join two dots with a line.');
  });

  it('shows the How to play of the Game being played, and the Computer in chalk-dim', async () => {
    const app = await AppDriver.boot({ url: '/new', viewport: TABLET });
    await app.choose('Game', 'Brussels Sprouts');
    await app.tap('Play');

    expect(app.players).toEqual([
      { name: 'You', colour: 'lime' },
      { name: 'Computer', colour: 'dim' },
    ]);
    expect(app.controlsIn('list', 'How to play steps')).toContain('Each cross has four free arms.');
  });

  it('uses the rail on a phone held in landscape', async () => {
    const app = await AppDriver.boot({ url: '/game', viewport: PHONE_LANDSCAPE });

    expect(app.hasRole('complementary', 'Players and How to play')).toBe(true);
  });

  it('keeps the phone layout on a phone held upright: board and turn pill only', async () => {
    const app = await AppDriver.boot({ url: '/game', viewport: PHONE });

    expect(app.hasRole('complementary', 'Players and How to play')).toBe(false);
    expect(app.players).toEqual([]);
    expect(app.turn).toEqual({ text: 'Your move', colour: 'lime' });
    expect(app.hasRole('img', 'Game board')).toBe(true);
  });

  it('switches layout at 640 px wide, also when the device turns', async () => {
    const app = await AppDriver.boot({ url: '/game', viewport: { width: 639, height: 900 } });
    expect(app.hasRole('complementary', 'Players and How to play')).toBe(false);

    await app.resize({ width: 640, height: 900 });
    expect(app.hasRole('complementary', 'Players and How to play')).toBe(true);
    expect(app.turn).toEqual({ text: 'Your move', colour: 'lime' });

    await app.resize(PHONE);
    expect(app.hasRole('complementary', 'Players and How to play')).toBe(false);
    expect(app.turn).toEqual({ text: 'Your move', colour: 'lime' });
  });
});
