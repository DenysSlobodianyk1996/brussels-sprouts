import { Point } from './engine/rules';
import { AppDriver, BootOptions } from '../testing/app-driver';

/**
 * A whole game with one Cross, at (50, 50), its Arms' tips at (54, 50), (50, 54), (46, 50) and
 * (50, 46): a loop round its south-east corner, a loop round its north-west corner, then a curve
 * joining the outer Arms of the two Strokes. B4: 5 × 1 − 2 = 3 Moves, so the first player wins.
 */
const ONE_CROSS_GAME: Point[][] = [
  [
    [54, 50],
    [60, 50],
    [60, 60],
    [50, 60],
    [50, 54],
  ],
  [
    [46, 50],
    [40, 50],
    [40, 40],
    [50, 40],
    [50, 46],
  ],
  [
    [63, 63],
    [70, 70],
    [70, 30],
    [37, 37],
  ],
];

/** Olena (lime) and Taras (pink) start a Brussels Sprouts game with one Cross. */
async function friendsPlay(options: Omit<BootOptions, 'url'> = {}): Promise<AppDriver> {
  const app = await AppDriver.boot({ ...options, url: '/new' });
  await app.choose('Game', 'Brussels Sprouts');
  await app.choose('Opponent', 'Friend');
  await app.type('Player 1', 'Olena');
  await app.type('Player 2', 'Taras');
  await app.tap('Fewer crosses');
  await app.tap('Play');
  return app;
}

describe('Brussels Sprouts with a Friend', () => {
  beforeEach(() => localStorage.clear());

  it('starts with the Crosses, their Free ends ringed, and how many Moves are left', async () => {
    const app = await friendsPlay({ firstPlayer: 1 });

    expect(app.drawing('Game board')).toEqual({ marks: 1, curves: [] });
    expect(app.ringed('Game board')).toBe(4);
    expect(app.shows('Brussels Sprouts · move 1 · 3 left')).toBe(true);
    expect(app.shows('Coin toss: Taras goes first')).toBe(true);
    expect(app.turn).toEqual({ text: 'Taras, your move', colour: 'pink' });
  });

  it('joins two Free ends of the same Cross; the Stroke adds a Cross with two Free ends', async () => {
    const app = await friendsPlay();

    await app.drawCurve(ONE_CROSS_GAME[0]);

    expect(app.drawing('Game board')).toEqual({ marks: 2, curves: ['lime'] });
    expect(app.ringed('Game board')).toBe(4); // two of the Cross's, two of the Stroke's
    expect(app.shows('Brussels Sprouts · move 2 · 2 left')).toBe(true);
    expect(app.turn).toEqual({ text: 'Taras, your move', colour: 'pink' });
  });

  it('turns an illegal curve red with its reason, then throws it away', async () => {
    const app = await friendsPlay();
    await app.drawCurve(ONE_CROSS_GAME[0]);

    // From the west Arm, through the loop and out again, away from any end.
    await app.startCurve([
      [46, 50],
      [40, 50],
      [40, 70],
      [45, 70],
      [55, 55],
      [68, 52],
    ]);

    expect(app.preview('Game board')).toBe('error');
    expect(app.shows('That line crosses another one.')).toBe(true);

    // From the north Arm, outside the loop, to the Stroke's Arm inside it.
    await app.drawCurve([
      [50, 46],
      [50, 35],
      [65, 35],
      [65, 65],
      [58, 58],
    ]);

    expect(app.announced).toContain("Those ends don't share a region.");
    expect(app.drawing('Game board')).toEqual({ marks: 2, curves: ['lime'] });
    expect(app.turn).toEqual({ text: 'Taras, your move', colour: 'pink' });
  });

  it('ends after exactly 5n − 2 Moves: the result sheet names the winner and reveals the trick', async () => {
    const app = await friendsPlay();

    for (const curve of ONE_CROSS_GAME) {
      await app.drawCurve(curve);
    }

    expect(app.result).toEqual({ winner: 'Olena wins!', colour: 'lime' });
    expect(app.shows('Taras had no move left after move 3.')).toBe(true);
    expect(
      app.shows(
        'The trick: every game lasts 5n − 2 moves, where n is the number of starting crosses. Here n = 1, so 3 moves: the first player always wins.',
      ),
    ).toBe(true);
    expect(app.shows('Brussels Sprouts · move 3 · 0 left')).toBe(true);
    expect(app.drawing('Game board')).toEqual({ marks: 4, curves: ['lime', 'pink', 'lime'] });
    expect(app.ringed('Game board')).toBe(0);
  });

  it('records the finished game in History with its final board of Crosses', async () => {
    let app = await friendsPlay();
    for (const curve of ONE_CROSS_GAME) {
      await app.drawCurve(curve);
    }

    app = await app.visit('/history');

    expect(app.itemsIn('History')[0]).toMatch(/^Olena vs Taras, Olena won, Brussels Sprouts · /);
    await app.openItem('History', 0);
    expect(app.drawing('Final board')).toEqual({ marks: 4, curves: ['lime', 'pink', 'lime'] });
    expect(app.pageText).toContain('Crosses: 1');
    expect(app.pageText).toContain('Moves: 3');
  });

  it('is saved after every Move and Resumed with the same board, turn and Moves left', async () => {
    let app = await friendsPlay();
    await app.drawCurve(ONE_CROSS_GAME[0]);

    app = await app.visit('/');
    expect(app.shows('Brussels Sprouts · Olena vs Taras · move 2')).toBe(true);
    await app.tap('Resume');

    expect(app.drawing('Game board')).toEqual({ marks: 2, curves: ['lime'] });
    expect(app.shows('Brussels Sprouts · move 2 · 2 left')).toBe(true);
    expect(app.turn).toEqual({ text: 'Taras, your move', colour: 'pink' });

    await app.drawCurve(ONE_CROSS_GAME[1]);
    await app.drawCurve(ONE_CROSS_GAME[2]);

    expect(app.result).toEqual({ winner: 'Olena wins!', colour: 'lime' });
  });

  it('counts 5n − 2 Moves left for the default two Crosses', async () => {
    const app = await AppDriver.boot({ url: '/new' });
    await app.choose('Game', 'Brussels Sprouts');
    await app.choose('Opponent', 'Friend');
    await app.tap('Play');

    expect(app.drawing('Game board')).toEqual({ marks: 2, curves: [] });
    expect(app.shows('Brussels Sprouts · move 1 · 8 left')).toBe(true);
  });
});
