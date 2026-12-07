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
});
