import { AppDriver } from '../testing/app-driver';
import { finishedGame, friendsGame, seedHistory } from '../testing/history-fixtures';
import { HistoryEntry } from './history/game-history';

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
});
