import { Point } from './engine/sprouts';
import { AppDriver } from '../testing/app-driver';

/** With two starting Dots, A sits at (22, 50) and B at (78, 50) in board units. */
const A: Point = [22, 50];
const B: Point = [78, 50];

/** Olena (lime) and Taras (pink) start a Sprouts game with two Dots; Taras wins the toss. */
async function friendsPlay(): Promise<AppDriver> {
  const app = await AppDriver.boot({ url: '/new', firstPlayer: 1 });
  await app.choose('Opponent', 'Friend');
  await app.type('Player 1', 'Olena');
  await app.type('Player 2', 'Taras');
  await app.tap('Fewer dots');
  await app.tap('Play');
  return app;
}

describe('Saving and resuming a game in progress', () => {
  beforeEach(() => localStorage.clear());

  it('survives a reload: Welcome shows the move number, Resume the same board and turn', async () => {
    let app = await friendsPlay();
    await app.drawCurve([A, [50, 50], B]);
    await app.drawCurve([A, [50, 20], B]);
    await app.drawCurve([
      [50, 50],
      [50, 20],
    ]);

    app = await app.visit('/');

    expect(app.heading).toBe('Welcome back');
    expect(app.shows('Sprouts · Olena vs Taras · move 4')).toBe(true);

    await app.tap('Resume');

    expect(app.path).toBe('/game');
    expect(app.drawing('Game board')).toEqual({ marks: 5, curves: ['pink', 'lime', 'pink'] });
    expect(app.turn).toEqual({ text: 'Olena, your move', colour: 'lime' });
    expect(app.shows('Sprouts · move 4')).toBe(true);
    expect(app.shows('Coin toss')).toBe(false);
  });
});
