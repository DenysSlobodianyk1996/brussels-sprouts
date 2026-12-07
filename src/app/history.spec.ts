import { AppDriver } from '../testing/app-driver';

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
});
