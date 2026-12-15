import { AppDriver } from '../testing/app-driver';
import { finishedGame, friendsGame, seedHistory } from '../testing/history-fixtures';
import { HistoryEntry, HistoryPlayer } from './history/game-history';

describe('History', () => {
  beforeEach(() => localStorage.clear());

  describe('with no finished games', () => {
    it('the New game sheet says so under Recent games, with All games (0)', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      await app.tap('Recent games');

      expect(app.shows('No finished games yet.')).toBe(true);
      expect(app.hasControl('All games (0)')).toBe(true);
    });

    it('the History page says so', async () => {
      const app = await AppDriver.boot({ url: '/history' });

      expect(app.heading).toBe('History');
      expect(app.shows('No finished games yet.')).toBe(true);
    });
  });

  describe('with finished games', () => {
    /** Game k finished on day k of December: a larger k is newer. Stored oldest first on purpose. */
    function gamesOnDays(days: number): HistoryEntry[] {
      return Array.from({ length: days }, (_, i) =>
        friendsGame(`2026-12-${String(i + 1).padStart(2, '0')}T12:00:00.000Z`, {
          players: [
            { kind: 'person', name: `Game ${i + 1}`, chalk: 'lime' },
            { kind: 'person', name: 'Taras', chalk: 'pink' },
          ],
        }),
      );
    }
    const names = (items: string[]) => items.map((item) => item.split(' vs ')[0]);

    it('the sheet shows the newest 3 and All games with the count', async () => {
      seedHistory(gamesOnDays(5));
      const app = await AppDriver.boot({ url: '/new' });

      await app.tap('Recent games');

      expect(names(app.itemsIn('Recent games'))).toEqual(['Game 5', 'Game 4', 'Game 3']);
      expect(app.shows('No finished games yet.')).toBe(false);
      await app.tap('All games (5)');
      expect(app.path).toBe('/history');
    });

    it('the History page shows up to 20, newest first', async () => {
      seedHistory(gamesOnDays(24));
      const app = await AppDriver.boot({ url: '/history' });

      const shown = names(app.itemsIn('History'));
      expect(shown).toHaveLength(20);
      expect(shown[0]).toBe('Game 24');
      expect(shown[19]).toBe('Game 5');
    });

    it('each entry names both players and the winner', async () => {
      seedHistory([
        finishedGame({ finishedAt: '2026-12-02T10:00:00.000Z' }),
        friendsGame('2026-12-01T10:00:00.000Z', { winner: 1 }),
      ]);
      const app = await AppDriver.boot({ url: '/history' });

      const [vsComputer, vsFriend] = app.itemsIn('History');
      expect(vsComputer).toMatch(/^Olena vs Computer, Olena won, Sprouts · /);
      expect(vsFriend).toMatch(/^Olena vs Taras, Taras won, Sprouts · /);
    });

    it('a nameless player shows as You against the Computer, else as Player 1 or 2', async () => {
      seedHistory([
        finishedGame({
          finishedAt: '2026-12-02T10:00:00.000Z',
          players: [
            { kind: 'person', name: '', chalk: 'sky' },
            { kind: 'computer', difficulty: 'easy' },
          ],
        }),
        friendsGame('2026-12-01T10:00:00.000Z', {
          game: 'brussels',
          winner: 1,
          players: [
            { kind: 'person', name: '', chalk: 'sky' },
            { kind: 'person', name: ' ', chalk: 'mint' },
          ],
        }),
      ]);
      const app = await AppDriver.boot({ url: '/history' });

      const [vsComputer, vsFriend] = app.itemsIn('History');
      expect(vsComputer).toMatch(/^You vs Computer, You won, Sprouts · /);
      expect(vsFriend).toMatch(/^Player 1 vs Player 2, Player 2 won, Brussels Sprouts · /);
    });
  });

  it.each<[string, HistoryPlayer]>([
    ['null', { kind: 'computer', difficulty: null }],
    ['left out', { kind: 'computer' }],
  ])(
    'keeps a Brussels Sprouts game against the Computer whose Difficulty is %s',
    async (_, computer) => {
      seedHistory([
        finishedGame({
          game: 'brussels',
          players: [{ kind: 'person', name: 'Olena', chalk: 'lime' }, computer],
        }),
      ]);
      const app = await AppDriver.boot({ url: '/history' });

      expect(app.itemsIn('History')).toHaveLength(1);
      await app.openItem('History', 0);
      expect(app.pageText).not.toContain('Computer:');
    },
  );

  it.each([
    ['easy', 'Computer: Easy'],
    ['normal', 'Computer: Normal'],
  ] as const)('keeps a Sprouts game against the Computer at %s', async (difficulty, shown) => {
    seedHistory([
      finishedGame({
        players: [
          { kind: 'person', name: 'Olena', chalk: 'lime' },
          { kind: 'computer', difficulty },
        ],
      }),
    ]);
    const app = await AppDriver.boot({ url: '/history' });

    await app.openItem('History', 0);
    expect(app.shows(shown)).toBe(true);
  });

  it.each(['strong', 'perfect'])(
    'leaves out a Sprouts game against the Computer at the old Difficulty %s',
    async (difficulty) => {
      seedHistory([
        finishedGame({
          players: [
            { kind: 'person', name: 'Olena', chalk: 'lime' },
            { kind: 'computer', difficulty },
          ],
        } as never),
      ]);
      const app = await AppDriver.boot({ url: '/history' });

      expect(app.itemsIn('History')).toHaveLength(0);
    },
  );

  describe('an opened entry', () => {
    it('shows the final board drawn from the stored form, and the details', async () => {
      seedHistory([finishedGame({ starting: 2, moves: 2, startedBy: 1, winner: 0 })]);
      const app = await AppDriver.boot({ url: '/history' });
      expect(app.drawing('Final board')).toBeNull();

      await app.openItem('History', 0);

      expect(app.drawing('Final board')).toEqual({ marks: 4, curves: ['lime', 'dim'] });
      expect(app.shows('Dots: 2')).toBe(true);
      expect(app.shows('Moves: 2')).toBe(true);
      expect(app.shows('Computer started')).toBe(true);
      expect(app.shows('Computer: Normal')).toBe(true);
    });

    it('a Brussels Sprouts game between Friends shows crosses, and no Difficulty', async () => {
      seedHistory([
        friendsGame('2026-12-01T10:00:00.000Z', {
          game: 'brussels',
          starting: 1,
          moves: 3,
          board: {
            width: 200,
            height: 100,
            marks: [{ x: 100, y: 50, angle: 45 }],
            curves: [
              {
                player: 1,
                points: [
                  [90, 50],
                  [100, 20],
                  [110, 50],
                ],
              },
              {
                player: 0,
                points: [
                  [100, 60],
                  [100, 90],
                ],
              },
              {
                player: 1,
                points: [
                  [95, 55],
                  [60, 80],
                ],
              },
            ],
          },
        }),
      ]);
      const app = await AppDriver.boot({ url: '/history' });

      await app.openItem('History', 0);

      expect(app.drawing('Final board')).toEqual({ marks: 1, curves: ['pink', 'lime', 'pink'] });
      expect(app.shows('Crosses: 1')).toBe(true);
      expect(app.shows('Moves: 3')).toBe(true);
      expect(app.shows('Olena started')).toBe(true);
      expect(app.shows('Computer:')).toBe(false);
    });

    it('opens in the New game sheet too, and closes again', async () => {
      seedHistory([finishedGame()]);
      const app = await AppDriver.boot({ url: '/new' });
      await app.tap('Recent games');

      await app.openItem('Recent games', 0);
      expect(app.drawing('Final board')).not.toBeNull();

      await app.openItem('Recent games', 0);
      expect(app.drawing('Final board')).toBeNull();
    });
  });

  describe('unreadable stored history', () => {
    it.each([
      ['not JSON', '{oops'],
      ['not a list', JSON.stringify({ games: [] })],
      ['a list of junk', JSON.stringify([1, 'game', null, { players: [] }])],
    ])('counts as empty when it is %s', async (_, stored) => {
      localStorage.setItem('history', stored);
      const app = await AppDriver.boot({ url: '/new' });

      await app.tap('Recent games');
      expect(app.shows('No finished games yet.')).toBe(true);
      expect(app.hasControl('All games (0)')).toBe(true);

      await app.tap('All games (0)');
      expect(app.shows('No finished games yet.')).toBe(true);
    });

    it('leaves out a malformed entry and keeps the rest', async () => {
      seedHistory([
        finishedGame({ finishedAt: 'yesterday' }),
        finishedGame({
          board: { width: 100, height: 100, marks: [], curves: [{ player: 2, points: [] }] },
        } as never),
        { ...finishedGame(), game: 'chess' },
        friendsGame('2026-12-01T10:00:00.000Z'),
      ]);
      const app = await AppDriver.boot({ url: '/history' });

      expect(app.itemsIn('History')).toHaveLength(1);
      expect(app.itemsIn('History')[0]).toMatch(/^Olena vs Taras/);
    });
  });

  describe('the History page', () => {
    it('Back returns to the New game sheet it was opened from', async () => {
      const app = await AppDriver.boot({ url: '/new' });
      await app.tap('Recent games');
      await app.tap('All games (0)');

      await app.tap('Back');

      expect(app.path).toBe('/new');
    });

    it('Back leads to the New game sheet when History was opened directly', async () => {
      const app = await AppDriver.boot({ url: '/history' });

      await app.tap('Back');

      expect(app.path).toBe('/new');
    });

    it('speaks the chosen language', async () => {
      localStorage.setItem('language', 'uk');
      seedHistory([finishedGame()]);
      const app = await AppDriver.boot({ url: '/history' });

      expect(app.heading).toBe('Історія');
      expect(app.itemsIn('Історія')[0]).toMatch(
        /^Olena проти Комп.ютер, Перемога: Olena, Паростки · /,
      );
    });
  });
});
