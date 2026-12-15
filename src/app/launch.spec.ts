import { AppDriver } from '../testing/app-driver';
import {
  OLENA_VS_TARAS,
  brusselsBoard,
  seedGameInProgress,
  seedRawGameInProgress,
} from '../testing/game-in-progress';

describe('Launch', () => {
  beforeEach(() => localStorage.clear());

  it('opens a first visit on Welcome', async () => {
    const app = await AppDriver.boot();

    expect(app.path).toBe('/');
    expect(app.hasControl('Start')).toBe(true);
  });

  it('sends a returning player who has pressed Start before straight to New game', async () => {
    let app = await AppDriver.boot();
    await app.tap('Start');
    await app.tap('Play');

    app = await app.visit('/');

    expect(app.path).toBe('/new');
    expect(app.heading).toBe('New game');
  });

  it('opens New game on the next launch once Welcome has been seen, even without Start', async () => {
    let app = await AppDriver.boot();
    expect(app.hasControl('Start')).toBe(true);

    app = await app.reload();

    expect(app.path).toBe('/new');
    expect(app.heading).toBe('New game');
  });

  describe('with a game in progress', () => {
    it('shows Welcome back with the game as a card, Resume and New game', async () => {
      seedGameInProgress();

      const app = await AppDriver.boot();

      expect(app.path).toBe('/');
      expect(app.heading).toBe('Welcome back');
      expect(app.shows('Sprouts · Olena vs Taras · move 5')).toBe(true);
      expect(app.hasRole('img', 'Unfinished game')).toBe(true);
      expect(app.hasControl('Resume')).toBe(true);
      expect(app.hasControl('New game')).toBe(true);
      expect(app.hasControl('Start')).toBe(false);
    });

    it('opens on Welcome even for a returning player', async () => {
      let app = await AppDriver.boot();
      await app.tap('Start');
      seedGameInProgress();

      app = await app.visit('/');

      expect(app.path).toBe('/');
      expect(app.hasControl('Resume')).toBe(true);
    });

    it('Resume opens the Game screen', async () => {
      seedGameInProgress();
      const app = await AppDriver.boot();

      await app.tap('Resume');

      expect(app.path).toBe('/game');
      expect(app.hasRole('img', 'Game board')).toBe(true);
    });

    describe('Resume shows the saved game, not choices left unplayed on the New game sheet', () => {
      const BRUSSELS_FRIENDS = {
        game: 'brussels',
        player1: { name: 'Olena', chalk: 'sky' },
        player2: { name: 'Taras', chalk: 'peach' },
        starting: 2,
        moves: 2,
        board: brusselsBoard(2, 2),
      } as const;

      async function resumeAfterChangingTheSheet(viewport?: {
        width: number;
        height: number;
      }): Promise<AppDriver> {
        seedGameInProgress(BRUSSELS_FRIENDS);
        let app = await AppDriver.boot();
        await app.tap('New game');
        await app.choose('Game', 'Sprouts');
        await app.choose('Opponent', 'Computer');
        app = await app.visit('/', { viewport });
        await app.tap('Resume');
        return app;
      }

      it('on the turn pill, the info button and the menu', async () => {
        const app = await resumeAfterChangingTheSheet();

        expect(app.turn).toEqual({ text: 'Olena, your move', colour: 'sky' });

        await app.tap('How to play');
        expect(app.isSelected('Brussels Sprouts')).toBe(true);
        await app.press('Escape');

        await app.tap('Menu');
        await app.tapIn('menu', 'Menu', 'How to play');
        expect(app.isSelected('Brussels Sprouts')).toBe(true);
      });

      it('on the tablet rail', async () => {
        const app = await resumeAfterChangingTheSheet({ width: 1024, height: 768 });

        expect(app.turn).toEqual({ text: 'Olena, your move', colour: 'sky' });
        expect(app.players).toEqual([
          { name: 'Olena', colour: 'sky' },
          { name: 'Taras', colour: 'peach' },
        ]);
        expect(app.controlsIn('list', 'How to play steps')).toContain(
          'Each cross has four free arms.',
        );
      });
    });

    it('New game opens the New game sheet', async () => {
      seedGameInProgress();
      const app = await AppDriver.boot();

      await app.tap('New game');

      expect(app.path).toBe('/new');
      expect(app.heading).toBe('New game');
    });

    it('is given up when a new game is played instead', async () => {
      seedGameInProgress();
      let app = await AppDriver.boot();
      await app.tap('New game');
      await app.tap('Play');

      app = await app.visit('/');

      expect(app.hasControl('Resume')).toBe(false);
    });

    it('names a nameless player against the Computer "You"', async () => {
      seedGameInProgress({
        game: 'brussels',
        player1: { name: '', chalk: 'sky' },
        player2: { computer: null },
        starting: 2,
        moves: 0,
        board: brusselsBoard(2, 0),
      });

      const app = await AppDriver.boot();

      expect(app.shows('Brussels Sprouts · You vs Computer · move 1')).toBe(true);
    });

    it.each(['easy', 'normal'] as const)(
      'accepts a Sprouts game against the Computer at %s',
      async (difficulty) => {
        seedGameInProgress({ ...OLENA_VS_TARAS, player2: { computer: difficulty } });

        const app = await AppDriver.boot();

        expect(app.hasControl('Resume')).toBe(true);
      },
    );

    it('speaks the chosen language on the card', async () => {
      localStorage.setItem('language', 'de');
      seedGameInProgress();

      const app = await AppDriver.boot();

      expect(app.hasControl('Fortsetzen')).toBe(true);
      expect(app.shows('Olena gegen Taras · Zug 5')).toBe(true);
    });
  });

  describe('treats an unreadable game in progress as none', () => {
    const BRUSSELS = {
      ...OLENA_VS_TARAS,
      game: 'brussels',
      starting: 2,
      moves: 4,
      board: brusselsBoard(2, 4),
    };

    it('but reads a readable Brussels Sprouts game', async () => {
      seedRawGameInProgress(JSON.stringify(BRUSSELS));

      const app = await AppDriver.boot();

      expect(app.hasControl('Resume')).toBe(true);
    });

    it.each([
      ['broken JSON', '{"game": "sprouts", '],
      ['not an object', '42'],
      ['an unknown Game', JSON.stringify({ ...OLENA_VS_TARAS, game: 'chess' })],
      ['a missing player', JSON.stringify({ ...OLENA_VS_TARAS, player2: undefined })],
      ['a player without a chalk', JSON.stringify({ ...OLENA_VS_TARAS, player1: { name: 'A' } })],
      ['negative moves', JSON.stringify({ ...OLENA_VS_TARAS, moves: -1 })],
      ['fractional starting marks', JSON.stringify({ ...OLENA_VS_TARAS, starting: 2.5 })],
      ['too few starting dots', JSON.stringify({ ...OLENA_VS_TARAS, starting: 1 })],
      ['too many starting dots', JSON.stringify({ ...OLENA_VS_TARAS, starting: 7 })],
      [
        'too many starting crosses',
        JSON.stringify({ ...OLENA_VS_TARAS, game: 'brussels', starting: 6 }),
      ],
      [
        'a Sprouts Computer without a Difficulty',
        JSON.stringify({ ...OLENA_VS_TARAS, player2: { computer: null } }),
      ],
      [
        'a Brussels Sprouts Computer with a Difficulty',
        JSON.stringify({ ...OLENA_VS_TARAS, game: 'brussels', player2: { computer: 'normal' } }),
      ],
      [
        'a Sprouts Computer at the old Difficulty strong',
        JSON.stringify({ ...OLENA_VS_TARAS, player2: { computer: 'strong' } }),
      ],
      [
        'a Sprouts Computer at the old Difficulty perfect',
        JSON.stringify({ ...OLENA_VS_TARAS, player2: { computer: 'perfect' } }),
      ],
      ['a Sprouts game without a board', JSON.stringify({ ...OLENA_VS_TARAS, board: null })],
      [
        'a Sprouts board that is not a board',
        JSON.stringify({ ...OLENA_VS_TARAS, board: { dots: 'many' } }),
      ],
      [
        'a board with more Moves than the record counts',
        JSON.stringify({ ...OLENA_VS_TARAS, moves: 3 }),
      ],
      [
        'a board with other starting Dots than the record',
        JSON.stringify({ ...OLENA_VS_TARAS, starting: 4 }),
      ],
      ['a Brussels Sprouts game without a board', JSON.stringify({ ...BRUSSELS, board: null })],
      [
        'a Brussels Sprouts board that is not a board',
        JSON.stringify({ ...BRUSSELS, board: { crosses: 'many' } }),
      ],
      [
        'a Brussels Sprouts board with a Sprouts board in it',
        JSON.stringify({ ...BRUSSELS, board: OLENA_VS_TARAS.board }),
      ],
      [
        'a Brussels Sprouts board with more Moves than the record counts',
        JSON.stringify({ ...BRUSSELS, moves: 2 }),
      ],
      [
        'a Brussels Sprouts board with other starting Crosses than the record',
        JSON.stringify({ ...BRUSSELS, starting: 3 }),
      ],
    ])('%s', async (_, raw) => {
      seedRawGameInProgress(raw);

      const app = await AppDriver.boot();

      expect(app.hasControl('Resume')).toBe(false);
      expect(app.hasControl('Start')).toBe(true);
    });
  });
});
