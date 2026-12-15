import { AppDriver } from '../testing/app-driver';

const SPROUTS_STEPS = [
  'Each dot takes three lines.',
  'Join two dots with a line.',
  'Add a new dot on your line.',
  'Lines never cross each other.',
  'Last player able to move wins.',
];

describe('How to play', () => {
  beforeEach(() => localStorage.clear());

  it('Welcome shows the five Sprouts steps beside a board, starting on step 1', async () => {
    const app = await AppDriver.boot();

    expect(app.controlsIn('list', 'How to play steps')).toEqual(SPROUTS_STEPS);
    expect(app.isCurrent('Each dot takes three lines.')).toBe(true);
    expect(app.hasRole('img', 'Starting position')).toBe(true);
  });

  it('Welcome has a tab per Game; the Brussels Sprouts tab shows its own steps', async () => {
    const app = await AppDriver.boot();

    expect(app.controlsIn('tablist', 'Game')).toEqual(['Sprouts', 'Brussels Sprouts']);
    expect(app.isSelected('Sprouts')).toBe(true);

    await app.tap('Brussels Sprouts');

    expect(app.isSelected('Brussels Sprouts')).toBe(true);
    const steps = app.controlsIn('list', 'How to play steps');
    expect(steps).toContain('Each cross has four free arms.');
    expect(steps).not.toContain('Each dot takes three lines.');
    expect(app.hasControl('Full rules')).toBe(false);
  });

  it("Welcome's tabs start on the Game selected for New game", async () => {
    const app = await AppDriver.boot({ url: '/new' });
    await app.choose('Game', 'Brussels Sprouts');

    await app.tap('Home');

    expect(app.path).toBe('/');
    expect(app.isSelected('Brussels Sprouts')).toBe(true);
    expect(app.controlsIn('list', 'How to play steps')).toContain('Each cross has four free arms.');
  });

  describe('playing by itself', () => {
    beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] }));
    afterEach(() => vi.useRealTimers());

    it('moves to the next step every few seconds and wraps after step 5', async () => {
      const app = await AppDriver.boot();

      await app.wait(STEP_TIME);
      expect(app.isCurrent('Join two dots with a line.')).toBe(true);
      expect(app.hasRole('img', 'A line joins two marks')).toBe(true);

      await app.wait(STEP_TIME * 4);
      expect(app.isCurrent('Each dot takes three lines.')).toBe(true);
    });

    it('tapping a step shows it and stops playing', async () => {
      const app = await AppDriver.boot();

      await app.tap('Lines never cross each other.');
      await app.wait(STEP_TIME * 3);

      expect(app.isCurrent('Lines never cross each other.')).toBe(true);
      expect(app.hasRole('img', 'A crossing line is not allowed')).toBe(true);
    });

    it('with reduced motion, shows the steps without playing them', async () => {
      preferReducedMotion();
      const app = await AppDriver.boot();

      await app.wait(STEP_TIME * 3);

      expect(app.isCurrent('Each dot takes three lines.')).toBe(true);
      await app.tap('Join two dots with a line.');
      expect(app.hasRole('img', 'A line joins two marks')).toBe(true);
    });
  });
});

/** How long each step stays on screen while the How to play plays by itself. */
const STEP_TIME = 2800;

/** The device asks for reduced motion (system setting), for this test only. */
function preferReducedMotion(): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)',
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  onTestFinished(() => {
    vi.unstubAllGlobals();
  });
}
