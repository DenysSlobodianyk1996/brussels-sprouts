import { AppDriver } from '../testing/app-driver';

describe('Info panel', () => {
  beforeEach(() => localStorage.clear());

  it('the info button on Welcome slides in How to play, on the Sprouts tab', async () => {
    const app = await AppDriver.boot();

    await app.tap('How to play');

    expect(app.hasRole('dialog', 'How to play')).toBe(true);
    expect(app.controlsIn('tablist', 'Game')).toEqual(['Sprouts', 'Brussels Sprouts']);
    expect(app.isSelected('Sprouts')).toBe(true);
    expect(app.controlsIn('dialog', 'How to play')).toContain('Each dot takes three lines.');
  });

  it('the Brussels Sprouts tab shows its own steps', async () => {
    const app = await AppDriver.boot();
    await app.tap('How to play');

    await app.tap('Brussels Sprouts');

    expect(app.isSelected('Brussels Sprouts')).toBe(true);
    const panel = app.controlsIn('dialog', 'How to play');
    expect(panel).toContain('Each cross has four free arms.');
    expect(panel).not.toContain('Each dot takes three lines.');
  });

  it('opens from the Game screen too, on the Game being played', async () => {
    const app = await AppDriver.boot({ url: '/new' });
    await app.choose('Game', 'Brussels Sprouts');
    await app.tap('Play');

    await app.tap('How to play');

    expect(app.hasRole('dialog', 'How to play')).toBe(true);
    expect(app.isSelected('Brussels Sprouts')).toBe(true);
    expect(app.controlsIn('dialog', 'How to play')).toContain('Each cross has four free arms.');
    expect(app.hasRole('img', 'Game board')).toBe(true);
  });

  it.each([
    ['its close button', (app: AppDriver) => app.tap('Close')],
    ['an outside tap', (app: AppDriver) => app.tapOutside()],
    ['Escape', (app: AppDriver) => app.press('Escape')],
  ])('closes with %s and returns focus to the info button', async (_, close) => {
    const app = await AppDriver.boot({ url: '/game' });
    await app.tap('How to play');

    await close(app);

    expect(app.hasRole('dialog', 'How to play')).toBe(false);
    expect(app.path).toBe('/game');
    expect(app.focused).toBe('How to play');
  });

  it('takes focus when it opens and keeps it inside while open', async () => {
    const app = await AppDriver.boot();

    await app.tap('How to play');
    expect(app.focused).toBe('Close');

    await app.press('Tab', { shift: true });
    expect(app.focused).toBe('Full rules');

    await app.press('Tab');
    expect(app.focused).toBe('Close');
  });

  it('Full rules opens the rules of the tab being shown and closes the panel', async () => {
    const app = await AppDriver.boot();
    await app.tap('How to play');
    await app.tap('Brussels Sprouts');

    await app.tap('Full rules');

    expect(app.path).toBe('/rules?game=brussels');
    expect(app.heading).toBe('Rules');
    expect(app.isSelected('Brussels Sprouts')).toBe(true);
    expect(app.hasRole('dialog', 'How to play')).toBe(false);
  });
});
