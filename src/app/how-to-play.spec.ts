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

    it('previous and next step through by hand and stop playing', async () => {
      const app = await AppDriver.boot();

      await app.tap('Previous step');
      expect(app.isCurrent('Last player able to move wins.')).toBe(true);

      await app.tap('Next step');
      await app.tap('Next step');
      await app.wait(STEP_TIME * 3);
      expect(app.isCurrent('Join two dots with a line.')).toBe(true);
    });

    it('pause stops it and play starts it again', async () => {
      const app = await AppDriver.boot();

      await app.tap('Pause the steps');
      await app.wait(STEP_TIME * 2);
      expect(app.isCurrent('Each dot takes three lines.')).toBe(true);

      await app.tap('Play the steps');
      await app.wait(STEP_TIME);
      expect(app.isCurrent('Join two dots with a line.')).toBe(true);
    });

    it('with reduced motion, shows the steps without playing them', async () => {
      preferReducedMotion();
      const app = await AppDriver.boot();

      await app.wait(STEP_TIME * 3);

      expect(app.isCurrent('Each dot takes three lines.')).toBe(true);
      expect(app.hasControl('Play the steps')).toBe(false);
      await app.tap('Next step');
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
