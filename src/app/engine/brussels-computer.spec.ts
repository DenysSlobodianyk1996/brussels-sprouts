import { brusselsComputerMove } from './brussels-computer';
import { BrusselsBoard, play, refusal, startBrussels, winner } from './brussels';
import { seededRandom } from './computer';

/** Plays a whole game with the Computer on both sides, checking every Move it returns. */
function playOut(board: BrusselsBoard, seed: number): BrusselsBoard {
  const random = seededRandom(seed);
  while (winner(board) === null) {
    const move = brusselsComputerMove(board, random);
    expect(refusal(board, move)).toBeNull();
    board = play(board, move);
  }
  return board;
}

describe('The Computer in Brussels Sprouts', () => {
  for (let n = 1; n <= 5; n++) {
    it(`plays only Moves the engine accepts, to the end: ${5 * n - 2} Moves with ${n} Cross${n > 1 ? 'es' : ''} (A2, B4)`, () => {
      for (const seed of [11, 12]) {
        const end = playOut(startBrussels(n, seed % 2 === 0 ? 1 : 0), seed * 10 + n);

        expect(end.moves).toBe(5 * n - 2);
      }
    }, 60_000);
  }

  it('picks different legal Moves for different seeds', () => {
    const board = startBrussels(2, 0);
    const ends = new Set<string>();
    const paths = new Set<string>();

    for (let seed = 1; seed <= 20; seed++) {
      const move = brusselsComputerMove(board, seededRandom(seed));
      ends.add([move.from, move.to].sort().join('-'));
      paths.add(JSON.stringify(move.path));
    }

    expect(ends.size).toBeGreaterThanOrEqual(4);
    expect(paths.size).toBeGreaterThanOrEqual(4);
  });

  it('gives the same Move for the same seed', () => {
    const board = startBrussels(3, 1);

    expect(brusselsComputerMove(board, seededRandom(7))).toEqual(
      brusselsComputerMove(board, seededRandom(7)),
    );
  });

  it('throws only when the game is over', () => {
    const board = playOut(startBrussels(1, 0), 5);

    expect(() => brusselsComputerMove(board, seededRandom(1))).toThrow();
  });
});
