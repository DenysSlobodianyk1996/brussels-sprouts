import { COMPUTER_PAUSE } from './computer/computer';
import { computerMove, seededRandom } from './engine/computer';
import { Point, readSprouts } from './engine/sprouts';
import { GAME_IN_PROGRESS_KEY } from './game-in-progress/game-in-progress';
import { AppDriver, BootOptions } from '../testing/app-driver';

/** With two starting Dots, A sits at (22, 50) and B at (78, 50) in board units. */
const A: Point = [22, 50];
const B: Point = [78, 50];

/** How long the Computer pauses before its Move, at the least. */
const PAUSE = 800;
const PAUSED = { provide: COMPUTER_PAUSE, useValue: PAUSE };

/** A nameless player starts Sprouts with two Dots against the Computer at easy. */
async function playComputer(options: Omit<BootOptions, 'url'> = {}): Promise<AppDriver> {
  const app = await AppDriver.boot({
    ...options,
    url: '/new',
    providers: [PAUSED, ...(options.providers ?? [])],
  });
  await app.choose('Opponent', 'Computer');
  await app.choose('Difficulty', 'Easy');
  await app.tap('Fewer dots');
  await app.tap('Play');
  return app;
}

/** A legal Move for the player, drawn along the points the engine's own planner finds. */
async function drawSomeMove(app: AppDriver, seed: number): Promise<void> {
  const saved = JSON.parse(localStorage.getItem(GAME_IN_PROGRESS_KEY) ?? 'null');
  const board = readSprouts(saved?.board ?? null);
  if (!board) {
    throw new Error('No game in progress to move in');
  }
  await app.drawCurve(computerMove(board, 'easy', seededRandom(seed)).path);
}

describe('Sprouts against the Computer at easy', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  });
  afterEach(() => vi.useRealTimers());

  it('when it wins the toss it thinks with the board locked, then draws its Move in dim chalk', async () => {
    const app = await playComputer({ firstPlayer: 1 });

    expect(app.turn?.text).toBe('Computer is thinking…');
    expect(app.ringed('Game board')).toBe(0);

    await app.drawCurve([A, [50, 50], B]);
    await app.wait(PAUSE - 1);

    expect(app.drawing('Game board')).toEqual({ marks: 2, curves: [] });

    await app.wait(1);

    expect(app.drawing('Game board')).toEqual({ marks: 3, curves: ['dim'] });
    expect(app.turn?.text).toBe('Your move');
    expect(app.ringed('Game board')).toBeGreaterThan(0);
    expect(app.shows('Sprouts · move 2')).toBe(true);
  });

  it('answers the player’s Move after its pause', async () => {
    const app = await playComputer();

    await app.drawCurve([A, [50, 50], B]);

    expect(app.turn?.text).toBe('Computer is thinking…');

    await app.wait(PAUSE);

    expect(app.drawing('Game board')?.curves).toHaveLength(2);
    expect(app.drawing('Game board')?.curves[1]).toBe('dim');
    expect(app.turn?.text).toBe('Your move');
  });

  it('plays a whole game to the result sheet, which goes into History', async () => {
    let app = await playComputer({ firstPlayer: 1 });

    for (let turn = 0; app.result === null && turn < 20; turn++) {
      if (app.turn?.text === 'Computer is thinking…') {
        await app.wait(PAUSE);
      } else {
        await drawSomeMove(app, turn);
      }
    }

    expect(app.result).not.toBeNull();
    expect(localStorage.getItem(GAME_IN_PROGRESS_KEY)).toBeNull();

    app = await app.visit('/history');

    expect(app.itemsIn('History')).toHaveLength(1);
  });

  it('picks up its turn after a reload (Resume)', async () => {
    let app = await playComputer();
    await app.drawCurve([A, [50, 50], B]);

    app = await app.visit('/', { providers: [PAUSED] });
    await app.tap('Resume');

    expect(app.turn?.text).toBe('Computer is thinking…');
    expect(app.drawing('Game board')?.marks).toBe(3);

    await app.wait(PAUSE);

    expect(app.drawing('Game board')?.marks).toBe(4);
    expect(app.drawing('Game board')?.curves[1]).toBe('dim');
    expect(app.turn?.text).toBe('Your move');
  });
});
