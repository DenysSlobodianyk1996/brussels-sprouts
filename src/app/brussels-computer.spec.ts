import { COMPUTER_PAUSE } from './computer/computer';
import { readBrussels, startBrussels } from './engine/brussels';
import { brusselsComputerMove } from './engine/brussels-computer';
import { seededRandom } from './engine/computer';
import { GAME_IN_PROGRESS_KEY } from './game-in-progress/game-in-progress';
import { AppDriver, BootOptions } from '../testing/app-driver';

/** How long the Computer pauses before its Move, at the least. */
const PAUSE = 800;
const PAUSED = { provide: COMPUTER_PAUSE, useValue: PAUSE };

/** A nameless player starts Brussels Sprouts with one Cross against the Computer. */
async function playComputer(options: Omit<BootOptions, 'url'> = {}): Promise<AppDriver> {
  const app = await AppDriver.boot({
    ...options,
    url: '/new',
    providers: [PAUSED, ...(options.providers ?? [])],
  });
  await app.choose('Game', 'Brussels Sprouts');
  await app.choose('Opponent', 'Computer');
  await app.tap('Fewer crosses');
  await app.tap('Play');
  return app;
}

/**
 * A legal Move for the player, drawn along a Curve the engine's own Computer finds. Before the first
 * Move nothing is saved yet: the board is then the one Cross the player starts on.
 */
async function drawSomeMove(app: AppDriver, seed: number): Promise<void> {
  const saved = JSON.parse(localStorage.getItem(GAME_IN_PROGRESS_KEY) ?? 'null');
  const board = saved ? readBrussels(saved.board) : startBrussels(1, 0);
  if (!board) {
    throw new Error('The game in progress could not be read');
  }
  await app.drawCurve(brusselsComputerMove(board, seededRandom(seed)).path);
}

/** One Cross at (50, 50): a loop round its south-east corner, from the east Arm to the south. */
const FIRST_LOOP = [
  [54, 50],
  [60, 50],
  [60, 60],
  [50, 60],
  [50, 54],
] as const;

describe('Brussels Sprouts against the Computer', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  });
  afterEach(() => vi.useRealTimers());

  it('offers no Difficulty', async () => {
    const app = await AppDriver.boot({ url: '/new' });
    await app.choose('Game', 'Brussels Sprouts');
    await app.choose('Opponent', 'Computer');

    expect(app.hasControl('Difficulty')).toBe(false);
  });

  it('when it wins the toss it thinks with the board locked, then draws its Move in dim chalk', async () => {
    const app = await playComputer({ firstPlayer: 1 });

    expect(app.turn?.text).toBe('Computer is thinking…');
    expect(app.ringed('Game board')).toBe(0);

    await app.drawCurve(FIRST_LOOP);
    await app.wait(PAUSE - 1);

    expect(app.drawing('Game board')).toEqual({ marks: 1, curves: [] });

    await app.wait(1);

    expect(app.drawing('Game board')).toEqual({ marks: 2, curves: ['dim'] });
    expect(app.turn?.text).toBe('Your move');
    expect(app.ringed('Game board')).toBe(4);
    expect(app.shows('Brussels Sprouts · move 2 · 2 left')).toBe(true);
  });

  it('plays a 1-Cross game to the result sheet with the trick revealed, in 3 Moves', async () => {
    const app = await playComputer({ firstPlayer: 0 });

    for (let turn = 0; app.result === null && turn < 10; turn++) {
      if (app.turn?.text === 'Computer is thinking…') {
        await app.wait(PAUSE);
      } else {
        await drawSomeMove(app, turn + 1);
      }
    }

    // 5 × 1 − 2 = 3 Moves: the player moved first, so moved last and wins.
    expect(app.result).toEqual({ winner: 'You win!', colour: expect.any(String) });
    expect(app.shows('Brussels Sprouts · move 3 · 0 left')).toBe(true);
    expect(app.drawing('Game board')?.curves).toEqual([
      expect.any(String),
      'dim',
      expect.any(String),
    ]);
    expect(app.pageText).toContain('The trick: every game lasts 5n − 2 moves');
    expect(localStorage.getItem(GAME_IN_PROGRESS_KEY)).toBeNull();
  });

  it('picks up its turn after a reload (Resume)', async () => {
    let app = await playComputer({ firstPlayer: 0 });
    await app.drawCurve(FIRST_LOOP);

    app = await app.visit('/', { providers: [PAUSED] });
    await app.tap('Resume');

    expect(app.turn?.text).toBe('Computer is thinking…');
    expect(app.drawing('Game board')?.marks).toBe(2);

    await app.wait(PAUSE);

    expect(app.drawing('Game board')?.marks).toBe(3);
    expect(app.drawing('Game board')?.curves[1]).toBe('dim');
    expect(app.turn?.text).toBe('Your move');
  });
});
