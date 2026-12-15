import { AppDriver } from '../testing/app-driver';

describe('New game sheet', () => {
  beforeEach(() => localStorage.clear());

  it('opens on Sprouts against the Computer at normal, with 3 starting dots', async () => {
    const app = await AppDriver.boot({ url: '/new' });

    expect(app.chosen('Game')).toBe('Sprouts');
    expect(app.chosen('Opponent')).toBe('Computer');
    expect(app.chosen('Difficulty')).toBe('Normal');
    expect(app.valueOf('Dots')).toBe('3');
  });

  describe('Difficulty', () => {
    const teaser =
      'In Brussels Sprouts the number of crosses decides the winner. Play to find out why.';

    it('offers easy and normal in Sprouts against the Computer', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      expect(app.available('Difficulty')).toEqual(['Easy', 'Normal']);
      await app.choose('Difficulty', 'Easy');
      expect(app.chosen('Difficulty')).toBe('Easy');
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

  describe('players', () => {
    const chalks = ['Sprout lime', 'Chalk pink', 'Sky', 'Lilac', 'Peach', 'Mint', 'Lemon', 'Coral'];

    it('against the Computer: your name and colour, then a fixed Computer row', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      expect(app.hasField('You')).toBe(true);
      expect(app.chosen('Your colour')).toBe('Sprout lime');
      expect(app.available('Your colour')).toEqual(chalks);
      expect(app.hasField('Player 2')).toBe(false);
      expect(app.hasChoice('Player 2 colour')).toBe(false);
      expect(app.shows('Computer')).toBe(true);
    });

    it('against a Friend: two names, lime and pink, each unable to take the other one’s colour', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      await app.choose('Opponent', 'Friend');
      await app.type('Player 1', 'Olena');
      await app.type('Player 2', 'Taras');

      expect(app.valueOf('Player 1')).toBe('Olena');
      expect(app.valueOf('Player 2')).toBe('Taras');
      expect(app.chosen('Player 1 colour')).toBe('Sprout lime');
      expect(app.chosen('Player 2 colour')).toBe('Chalk pink');
      expect(app.available('Player 1 colour')).not.toContain('Chalk pink');
      expect(app.available('Player 2 colour')).not.toContain('Sprout lime');

      await app.choose('Player 1 colour', 'Sky');
      expect(app.chosen('Player 1 colour')).toBe('Sky');
      expect(app.available('Player 2 colour')).toContain('Sprout lime');
      expect(app.available('Player 2 colour')).not.toContain('Sky');

      await app.choose('Player 2 colour', 'Sky');
      expect(app.chosen('Player 2 colour')).toBe('Chalk pink');
    });

    it('never lets the two colours match, even when picked against the Computer', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      await app.choose('Your colour', 'Chalk pink');
      await app.choose('Opponent', 'Friend');

      expect(app.chosen('Player 1 colour')).toBe('Chalk pink');
      expect(app.chosen('Player 2 colour')).toBe('Sprout lime');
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

  describe('remembered choices', () => {
    it('survive a reload', async () => {
      let app = await AppDriver.boot({ url: '/new' });
      await app.choose('Difficulty', 'Easy');
      await app.tap('More dots');
      await app.choose('Opponent', 'Friend');
      await app.choose('Game', 'Brussels Sprouts');
      await app.tap('More crosses');
      await app.type('Player 1', 'Olena');
      await app.type('Player 2', 'Taras');
      await app.choose('Player 1 colour', 'Mint');
      await app.choose('Player 2 colour', 'Coral');

      app = await app.reload();

      expect(app.chosen('Game')).toBe('Brussels Sprouts');
      expect(app.chosen('Opponent')).toBe('Friend');
      expect(app.valueOf('Player 1')).toBe('Olena');
      expect(app.valueOf('Player 2')).toBe('Taras');
      expect(app.chosen('Player 1 colour')).toBe('Mint');
      expect(app.chosen('Player 2 colour')).toBe('Coral');
      expect(app.valueOf('Crosses')).toBe('3');
      await app.choose('Game', 'Sprouts');
      expect(app.valueOf('Dots')).toBe('4');
      await app.choose('Opponent', 'Computer');
      expect(app.chosen('Difficulty')).toBe('Easy');
    });

    it('each live under their own key', async () => {
      const app = await AppDriver.boot({ url: '/new' });
      await app.choose('Opponent', 'Friend');
      await app.type('Player 2', 'Taras');
      await app.tap('More dots');

      expect(localStorage.getItem('opponent')).toBe('friend');
      expect(localStorage.getItem('player2Name')).toBe('Taras');
      expect(localStorage.getItem('startingDots')).toBe('4');
    });

    it('fall back to the defaults when unreadable', async () => {
      Object.entries({
        game: 'chess',
        opponent: '',
        difficulty: 'impossible',
        player1Colour: 'black',
        player2Colour: '{"x":1}',
        startingDots: '99',
        startingCrosses: '2.5',
      }).forEach(([key, value]) => localStorage.setItem(key, value));

      const app = await AppDriver.boot({ url: '/new' });

      expect(app.chosen('Game')).toBe('Sprouts');
      expect(app.chosen('Opponent')).toBe('Computer');
      expect(app.chosen('Difficulty')).toBe('Normal');
      expect(app.valueOf('Dots')).toBe('3');
      expect(app.chosen('Your colour')).toBe('Sprout lime');
      await app.choose('Game', 'Brussels Sprouts');
      expect(app.valueOf('Crosses')).toBe('2');
      await app.choose('Opponent', 'Friend');
      expect(app.chosen('Player 2 colour')).toBe('Chalk pink');
    });

    it.each(['strong', 'perfect'])('fall back to normal for the old Difficulty %s', async (old) => {
      localStorage.setItem('difficulty', old);

      const app = await AppDriver.boot({ url: '/new' });

      expect(app.chosen('Difficulty')).toBe('Normal');
    });

    it('never come back as two equal colours', async () => {
      localStorage.setItem('opponent', 'friend');
      localStorage.setItem('player1Colour', 'sky');
      localStorage.setItem('player2Colour', 'sky');

      const app = await AppDriver.boot({ url: '/new' });

      expect(app.chosen('Player 1 colour')).toBe('Sky');
      expect(app.chosen('Player 2 colour')).toBe('Chalk pink');
    });

    it('fall back to the defaults when storage can’t be read at all', async () => {
      const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      try {
        const app = await AppDriver.boot({ url: '/new' });

        expect(app.chosen('Game')).toBe('Sprouts');
        await app.tap('More dots');
        expect(app.valueOf('Dots')).toBe('4');
      } finally {
        getItem.mockRestore();
        setItem.mockRestore();
      }
    });
  });

  describe('Play', () => {
    it('opens the Game screen with the turn pill in the first player’s name and colour', async () => {
      const app = await AppDriver.boot({ url: '/new' });
      await app.choose('Opponent', 'Friend');
      await app.type('Player 1', 'Olena');
      await app.choose('Player 1 colour', 'Lilac');

      await app.tap('Play');

      expect(app.path).toBe('/game');
      expect(app.turn).toEqual({ text: 'Olena, your move', colour: 'lilac' });
    });

    it('addresses you when you left your name empty against the Computer', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      await app.tap('Play');

      expect(app.turn).toEqual({ text: 'Your move', colour: 'lime' });
    });

    it('names Player 1 when two friends left the names empty', async () => {
      const app = await AppDriver.boot({ url: '/new' });
      await app.choose('Opponent', 'Friend');

      await app.tap('Play');

      expect(app.turn).toEqual({ text: 'Player 1, your move', colour: 'lime' });
    });
  });
  describe('header', () => {
    it('the Home button leads back to Welcome, even for a returning player', async () => {
      let app = await AppDriver.boot();
      await app.tap('Start');
      app = await app.visit('/');
      expect(app.path).toBe('/new');

      await app.tap('Home');

      expect(app.path).toBe('/');
      expect(app.hasControl('Start')).toBe(true);
    });

    it('the language button opens the language menu', async () => {
      const app = await AppDriver.boot({ url: '/new' });

      await app.tap('Language');
      await app.tap('Deutsch');

      expect(app.heading).toBe('Neues Spiel');
      expect(app.hasControl('Startseite')).toBe(true);
    });

    it('the info button opens How to play on the Game selected on the sheet', async () => {
      const app = await AppDriver.boot({ url: '/new' });
      await app.choose('Game', 'Brussels Sprouts');

      await app.tap('How to play');

      expect(app.hasRole('dialog', 'How to play')).toBe(true);
      expect(app.controlsIn('dialog', 'How to play')).toContain('Each cross has four free arms.');
    });
  });
});
