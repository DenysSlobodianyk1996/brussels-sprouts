import { computerMove, seededRandom } from './computer';
import { Solver, labelled, options, positionOf } from './sprouts-search';
import { play, startSprouts, winner } from './sprouts';

describe('The Region model the Computer plans on', () => {
  it('foresees every position a drawn Move leads to', () => {
    for (let n = 1; n <= 4; n++) {
      for (let seed = 1; seed <= 4; seed++) {
        const random = seededRandom(seed * 7 + n);
        let board = startSprouts(n, 0);
        while (winner(board) === null) {
          const foreseen = options(positionOf(board)).map((o) => labelled(o.position));
          const move = computerMove(board, 'easy', random);
          board = play(board, move);
          expect(foreseen).toContain(labelled(positionOf(board)));
        }
        expect(options(positionOf(board))).toEqual([]);
      }
    }
  });

  it('knows who wins from the start, as the literature does (Applegate et al. 1991)', () => {
    const solver = new Solver(() => 0);
    const firstWins = (n: number) => solver.wins(positionOf(startSprouts(n, 0)));

    // The first player wins with 3, 4 or 5 starting Dots, and loses with 1 or 2.
    expect([1, 2, 3, 4].map(firstWins)).toEqual([false, false, true, true]);
  });
});
