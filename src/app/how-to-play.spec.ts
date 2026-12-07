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
});
