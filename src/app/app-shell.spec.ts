import { AppDriver } from '../testing/app-driver';

describe('App shell', () => {
  it('opens on Welcome with a Start button', async () => {
    const app = await AppDriver.boot();

    expect(app.path).toBe('/');
    expect(app.heading).toBe('Sprouts & Brussels Sprouts');
    expect(app.hasControl('Start')).toBe(true);
  });
});
