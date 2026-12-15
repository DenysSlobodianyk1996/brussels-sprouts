import { Point } from './engine/sprouts';
import { AppDriver, BootOptions } from '../testing/app-driver';

/** With two starting Dots, A sits at (22, 50) and B at (78, 50) in board units. */
const A: Point = [22, 50];
const B: Point = [78, 50];
/** The new Dot of a straight curve from A to B. */
const AB_MIDDLE: Point = [50, 50];

/** Olena (lime) and Taras (pink) start a Sprouts game with two Dots. */
async function friendsPlay(options: Omit<BootOptions, 'url'> = {}): Promise<AppDriver> {
  const app = await AppDriver.boot({ ...options, url: '/new' });
  await app.choose('Opponent', 'Friend');
  await app.type('Player 1', 'Olena');
  await app.type('Player 2', 'Taras');
  await app.tap('Fewer dots');
  await app.tap('Play');
  return app;
}

describe('Sprouts with a Friend: drawing a Move', () => {
  beforeEach(() => localStorage.clear());

  it('starts with the coin toss: who goes first, the move count and the Dots to start from ringed', async () => {
    const app = await friendsPlay({ firstPlayer: 1 });

    expect(app.shows('Coin toss: Taras goes first')).toBe(true);
    expect(app.turn).toEqual({ text: 'Taras, your move', colour: 'pink' });
    expect(app.shows('Sprouts · move 1')).toBe(true);
    expect(app.drawing('Game board')).toEqual({ marks: 2, curves: [] });
    expect(app.ringed('Game board')).toBe(2);
  });

  it('draws a dashed line in the player’s chalk while dragging, with the valid targets ringed', async () => {
    const app = await friendsPlay();

    await app.startCurve([A, [40, 30], [60, 30]]);

    expect(app.preview('Game board')).toBe('lime');
    expect(app.ringed('Game board')).toBe(2); // B, and A itself for a loop
    expect(app.shows('Lift your finger on a dot with room left.')).toBe(true);
  });

  it('commits a legal curve with a new Dot, and passes the turn', async () => {
    const app = await friendsPlay();

    await app.drawCurve([A, AB_MIDDLE, B]);

    expect(app.drawing('Game board')).toEqual({ marks: 3, curves: ['lime'] });
    expect(app.preview('Game board')).toBeNull();
    expect(app.turn).toEqual({ text: 'Taras, your move', colour: 'pink' });
    expect(app.shows('Sprouts · move 2')).toBe(true);
    expect(app.shows('Coin toss')).toBe(false);

    await app.drawCurve([A, [50, 20], B]);

    expect(app.drawing('Game board')).toEqual({ marks: 4, curves: ['lime', 'pink'] });
    expect(app.turn).toEqual({ text: 'Olena, your move', colour: 'lime' });
    expect(app.shows('Sprouts · move 3')).toBe(true);
  });

  it('turns an illegal curve red with its reason, then throws it away', async () => {
    const app = await friendsPlay();
    await app.drawCurve([A, AB_MIDDLE, B]);

    await app.startCurve([A, [30, 70], [40, 30]]);

    expect(app.preview('Game board')).toBe('error');
    expect(app.shows('That line crosses another one.')).toBe(true);

    await app.drawCurve([A, [30, 70], [40, 30], AB_MIDDLE]);

    expect(app.drawing('Game board')).toEqual({ marks: 3, curves: ['lime'] });
    expect(app.preview('Game board')).toBeNull();
    expect(app.announced).toContain('That line crosses another one.');
    expect(app.turn).toEqual({ text: 'Taras, your move', colour: 'pink' });
  });

  it('throws away a curve released away from any Dot', async () => {
    const app = await friendsPlay();

    await app.drawCurve([A, [50, 20], [50, 10]]);

    expect(app.drawing('Game board')).toEqual({ marks: 2, curves: [] });
    expect(app.turn).toEqual({ text: 'Olena, your move', colour: 'lime' });
  });

  it('uses two Lives for a loop; a full Dot is no longer ringed and refuses curves', async () => {
    const app = await friendsPlay();

    await app.drawCurve([A, [12, 40], [7, 50], [12, 60], A]);
    await app.drawCurve([A, [50, 70], B]);

    expect(app.drawing('Game board')).toEqual({ marks: 4, curves: ['lime', 'pink'] });
    expect(app.ringed('Game board')).toBe(3);

    await app.drawCurve([B, [50, 85], [22, 85], A]);

    expect(app.shows('That dot is full.')).toBe(true);
    expect(app.drawing('Game board')).toEqual({ marks: 4, curves: ['lime', 'pink'] });
  });

  it('keeps working after the screen turns: the board is in board units, not pixels', async () => {
    const app = await friendsPlay({ viewport: { width: 390, height: 844 } });
    await app.drawCurve([A, AB_MIDDLE, B]);

    await app.resize({ width: 844, height: 390 });
    await app.drawCurve([A, [50, 20], B]);

    expect(app.drawing('Game board')).toEqual({ marks: 4, curves: ['lime', 'pink'] });
    expect(app.turn).toEqual({ text: 'Olena, your move', colour: 'lime' });
  });
});
