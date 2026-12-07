import { AppDriver } from '../testing/app-driver';

describe('Full rules', () => {
  beforeEach(() => localStorage.clear());

  it('/rules shows the full rules of Sprouts by default', async () => {
    const app = await AppDriver.boot({ url: '/rules' });

    expect(app.heading).toBe('Rules');
    expect(app.isSelected('Sprouts')).toBe(true);
    expect(app.pageText).toContain('Start with n dots, from 2 to 6. Each dot has three lives.');
    expect(app.pageText).toContain('at least 2n and at most 3n − 1 moves');
    expect(app.pageText).not.toContain('5n − 2');
  });

  it('the Brussels Sprouts tab shows its rules, including the 5n − 2 trick', async () => {
    const app = await AppDriver.boot({ url: '/rules' });

    await app.tap('Brussels Sprouts');

    expect(app.path).toBe('/rules?game=brussels');
    expect(app.isSelected('Brussels Sprouts')).toBe(true);
    expect(app.pageText).toContain('Start with n crosses, from 1 to 5.');
    expect(app.pageText).toContain('Every game lasts exactly 5n − 2 moves, however it is played.');
    expect(app.table('Moves and winner by starting crosses')).toEqual([
      ['Crosses (n)', 'Moves (5n − 2)', 'Winner'],
      ['1', '3', 'First player'],
      ['2', '8', 'Second player'],
      ['3', '13', 'First player'],
      ['4', '18', 'Second player'],
      ['5', '23', 'First player'],
    ]);
    expect(app.pageText).not.toContain('Start with n dots');
  });

  it('/rules opens on the Game selected for New game', async () => {
    const app = await AppDriver.boot({ url: '/new' });
    await app.choose('Game', 'Brussels Sprouts');

    const rules = await app.visit('/rules');

    expect(rules.isSelected('Brussels Sprouts')).toBe(true);
  });

  it('an unknown Game in the address falls back to Sprouts', async () => {
    const app = await AppDriver.boot({ url: '/rules?game=chess' });

    expect(app.isSelected('Sprouts')).toBe(true);
  });

  it('is translated', async () => {
    localStorage.setItem('language', 'uk');
    const app = await AppDriver.boot({ url: '/rules?game=brussels' });

    expect(app.heading).toBe('Правила');
    expect(app.pageText).toContain('Кожна гра триває рівно 5n − 2 ходів');
  });

  it('Back returns to the page the rules were opened from', async () => {
    const app = await AppDriver.boot();
    await app.tap('How to play');
    await app.tap('Full rules');

    await app.tap('Back');

    expect(app.path).toBe('/');
    expect(app.hasControl('Start')).toBe(true);
  });

  it('Back goes to Welcome when the rules were opened directly', async () => {
    const app = await AppDriver.boot({ url: '/rules' });

    await app.tap('Back');

    expect(app.path).toBe('/');
  });
});
