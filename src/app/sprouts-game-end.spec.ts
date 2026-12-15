import { Point } from './engine/sprouts';
import { COIN_TOSS } from './game-in-progress/board-game';
import { HISTORY_KEY } from './history/game-history';
import { AppDriver, BootOptions } from '../testing/app-driver';
import { FakePlatform } from '../testing/fake-platform';
import { friendsGame, seedHistory } from '../testing/history-fixtures';

/** With two starting Dots, A sits at (22, 50) and B at (78, 50) in board units. */
const A: Point = [22, 50];
const B: Point = [78, 50];

/**
 * The shortest two-Dot game (S6: 2n = 4 Moves): A–B straight, over the top, under the bottom, then
 * the middle Dot to the top one. Player 1 draws Moves 1 and 3, player 2 Moves 2 and 4 and wins.
 */
const SHORTEST_GAME: Point[][] = [
  [A, [50, 50], B],
  [A, [22, 20], [78, 20], B],
  [A, [22, 80], [78, 80], B],
  [
    [50, 50],
    [50, 35],
    [50, 20],
  ],
];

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

async function playOut(app: AppDriver): Promise<void> {
  for (const curve of SHORTEST_GAME) {
    await app.drawCurve(curve);
  }
}

describe('Sprouts with a Friend: the end of the game', () => {
  beforeEach(() => localStorage.clear());

  it('goes on while a Move is left, with no result', async () => {
    const app = await friendsPlay();

    for (const curve of SHORTEST_GAME.slice(0, 3)) {
      await app.drawCurve(curve);
    }

    expect(app.result).toBeNull();
    expect(app.turn).toEqual({ text: 'Taras, your move', colour: 'pink' });
  });

  it('ends when the player to move has no legal Move: the result sheet names the winner', async () => {
    const app = await friendsPlay();

    await playOut(app);

    expect(app.result).toEqual({ winner: 'Taras wins!', colour: 'pink' });
    expect(app.shows('Olena had no move left after move 4.')).toBe(true);
    expect(app.announced).toContain('Taras wins! Olena had no move left after move 4.');
    expect(app.drawing('Game board')).toEqual({
      marks: 6,
      curves: ['lime', 'pink', 'lime', 'pink'],
    });
    expect(app.ringed('Game board')).toBe(0);
  });

  it('writes the game into History, newest first, with its final board', async () => {
    seedHistory([friendsGame('2026-12-01T10:00:00.000Z', { winner: 0 })]);
    let app = await friendsPlay({ firstPlayer: 1 });

    await playOut(app);
    expect(app.result).toEqual({ winner: 'Olena wins!', colour: 'lime' });

    app = await app.visit('/history');
    const [newest, older] = app.itemsIn('History');
    expect(newest).toMatch(/^Olena vs Taras, Olena won, Sprouts · /);
    expect(older).toMatch(/^Olena vs Taras, Olena won, Sprouts · /);
    await app.openItem('History', 0);
    expect(app.drawing('Final board')).toEqual({
      marks: 6,
      curves: ['pink', 'lime', 'pink', 'lime'],
    });
    expect(app.pageText).toContain('Taras started');
    expect(app.pageText).toContain('Moves: 4');
    expect(app.pageText).toContain('Dots: 2');

    app = await app.visit('/new');
    await app.tap('Recent games');
    expect(app.itemsIn('Recent games')[0]).toMatch(/^Olena vs Taras, Olena won, Sprouts · /);
    expect(app.hasControl('All games (2)')).toBe(true);
  });

  it('keeps the newest 20 games in History', async () => {
    seedHistory(
      Array.from({ length: 20 }, (_, i) =>
        friendsGame(`2026-11-${String(i + 1).padStart(2, '0')}T10:00:00.000Z`, {
          players: [
            { kind: 'person', name: `Game ${i + 1}`, chalk: 'lime' },
            { kind: 'person', name: 'Taras', chalk: 'pink' },
          ],
        }),
      ),
    );
    const app = await friendsPlay();

    await playOut(app);

    const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]') as unknown[];
    expect(stored).toHaveLength(20);
    const history = await app.visit('/history');
    const names = history.itemsIn('History').map((item) => item.split(' vs ')[0]);
    expect(names).toHaveLength(20);
    expect(names[0]).toBe('Olena');
    expect(names[1]).toBe('Game 20');
    expect(names).not.toContain('Game 1');
  });

  it('ends a Resumed game too: the game in progress is cleared, its players stay on screen', async () => {
    let app = await friendsPlay();
    for (const curve of SHORTEST_GAME.slice(0, 3)) {
      await app.drawCurve(curve);
    }
    // The New game settings change meanwhile; the saved game keeps its own.
    localStorage.setItem('game', 'brussels');
    localStorage.setItem('opponent', 'computer');
    app = await app.reload();

    await app.drawCurve(SHORTEST_GAME[3]);

    expect(app.result).toEqual({ winner: 'Taras wins!', colour: 'pink' });
    expect(app.shows('Olena had no move left after move 4.')).toBe(true);
    expect(app.drawing('Game board')?.curves).toEqual(['lime', 'pink', 'lime', 'pink']);
    app = await app.visit('/');
    expect(app.hasControl('Resume')).toBe(false);
  });

  it('Rematch starts a new game with the same settings and a fresh coin toss', async () => {
    const tosses: (0 | 1)[] = [0, 1];
    const app = await friendsPlay({
      providers: [{ provide: COIN_TOSS, useValue: () => tosses.shift() ?? 0 }],
    });
    await playOut(app);

    await app.tap('Rematch');

    expect(app.result).toBeNull();
    expect(app.path).toBe('/game');
    expect(app.drawing('Game board')).toEqual({ marks: 2, curves: [] });
    expect(app.shows('Sprouts · move 1')).toBe(true);
    expect(app.shows('Coin toss: Taras goes first')).toBe(true);
    expect(app.turn).toEqual({ text: 'Taras, your move', colour: 'pink' });
  });

  it('Change settings opens New game', async () => {
    const app = await friendsPlay();
    await playOut(app);

    await app.tap('Change settings');

    expect(app.path).toBe('/new');
    expect(app.valueOf('Player 1')).toBe('Olena');
    expect(app.valueOf('Dots')).toBe('2');
  });
  it('after the game ends, Android back just leaves: nothing unfinished to warn about', async () => {
    const android = new FakePlatform();
    const app = await friendsPlay({ providers: [android.provider] });
    await playOut(app);

    await app.pressBack();

    expect(app.hasRole('alertdialog', 'Leave this game?')).toBe(false);
    expect(app.path).toBe('/new');
    expect(android.exited).toBe(false);
  });

  it("after the game ends, the menu's Leave game just leaves", async () => {
    const app = await friendsPlay();
    await playOut(app);

    await app.tap('Menu');
    await app.tapIn('menu', 'Menu', 'Leave game');

    expect(app.hasRole('alertdialog', 'Leave this game?')).toBe(false);
    expect(app.path).toBe('/new');
  });
});
