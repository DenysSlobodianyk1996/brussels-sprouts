import { AppDriver } from '../testing/app-driver';

describe('Game menu', () => {
  beforeEach(() => localStorage.clear());

  it('the menu on the Game screen offers New game, Language, How to play and Leave game', async () => {
    const app = await AppDriver.boot({ url: '/game' });

    await app.tap('Menu');

    expect(app.controlsIn('menu', 'Menu')).toEqual([
      'New game',
      'Language',
      'How to play',
      'Leave game',
    ]);
  });
});
