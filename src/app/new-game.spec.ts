import { AppDriver } from '../testing/app-driver';

describe('New game sheet', () => {
  beforeEach(() => localStorage.clear());

  it('opens on Sprouts against the Computer at strong, with 3 starting dots', async () => {
    const app = await AppDriver.boot({ url: '/new' });

    expect(app.chosen('Game')).toBe('Sprouts');
    expect(app.chosen('Opponent')).toBe('Computer');
    expect(app.chosen('Difficulty')).toBe('Strong');
    expect(app.valueOf('Dots')).toBe('3');
  });

  describe('Difficulty', () => {
    const teaser =
      'In Brussels Sprouts the number of crosses decides the winner. Play to find out why.';

    it('offers easy, strong and perfect in Sprouts against the Computer', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      expect(app.available('Difficulty')).toEqual(['Easy', 'Strong', 'Perfect']);
      await app.choose('Difficulty', 'Perfect');
      expect(app.chosen('Difficulty')).toBe('Perfect');
      expect(app.shows(teaser)).toBe(false);
    });

    it('gives way to the teaser in Brussels Sprouts against the Computer', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      await app.choose('Game', 'Brussels Sprouts');

      expect(app.hasChoice('Difficulty')).toBe(false);
      expect(app.shows(teaser)).toBe(true);
    });

    it('is not offered against a Friend, in either Game', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      await app.choose('Opponent', 'Friend');
      expect(app.hasChoice('Difficulty')).toBe(false);

      await app.choose('Game', 'Brussels Sprouts');
      expect(app.hasChoice('Difficulty')).toBe(false);
      expect(app.shows(teaser)).toBe(false);
    });
  });

  describe('starting dots and crosses', () => {
    it('counts dots from 2 to 6 and never leaves those limits', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      for (let i = 0; i < 5; i++) await app.tap('More dots');
      expect(app.valueOf('Dots')).toBe('6');
      expect(app.isEnabled('More dots')).toBe(false);

      for (let i = 0; i < 6; i++) if (app.isEnabled('Fewer dots')) await app.tap('Fewer dots');
      expect(app.valueOf('Dots')).toBe('2');
      expect(app.isEnabled('Fewer dots')).toBe(false);
      expect(app.isEnabled('More dots')).toBe(true);
    });

    it('switches to crosses, 1 to 5 starting at 2, when the Game becomes Brussels Sprouts', async () => {
      const app = await AppDriver.boot({ url: '/new' });
      await app.tap('More dots');

      await app.choose('Game', 'Brussels Sprouts');

      expect(app.valueOf('Crosses')).toBe('2');
      expect(app.hasControl('More dots')).toBe(false);
      await app.tap('Fewer crosses');
      expect(app.valueOf('Crosses')).toBe('1');
      expect(app.isEnabled('Fewer crosses')).toBe(false);
      for (let i = 0; i < 4; i++) await app.tap('More crosses');
      expect(app.valueOf('Crosses')).toBe('5');
      expect(app.isEnabled('More crosses')).toBe(false);

      await app.choose('Game', 'Sprouts');
      expect(app.valueOf('Dots')).toBe('4');
    });
  });
});
