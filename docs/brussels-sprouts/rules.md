# Game rules

The rules the game engine implements, for both **Games** the app offers. Terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md); sources and proofs are in [`docs/research/brussels-sprouts-rules.md`](../research/brussels-sprouts-rules.md). This file is the rulebook: change a rule here first, then the engine and its tests.

Both games are played by two players taking turns, on one board, with **Normal play**: the player who makes the last **Move** wins.

## Common rules

- **C1** Two players take turns. Who moves first is chosen at random when the game starts and shown to both players.
- **C2** A **Curve** must not cross itself, any existing curve, or any mark on the board. It touches the drawing only at its two ends.
- **C3** Two ends can be joined only if they face into the same **Region**; otherwise no legal curve exists between them.
- **C4** Curves joining the same two ends but going a different way around the drawing are different moves.
- **C5** A player with no legal move has lost: the game ends and the other player, who moved last, wins.

## Sprouts (default game)

- **S1** The board starts with n **Dots** (2 to 6; default 3). Each dot has three **Lives**.
- **S2** A **Move** draws a curve between two dots with lives left, or from a dot back to itself (a loop costs that dot two lives).
- **S3** Each end of the curve uses one life of its dot.
- **S4** The player then places a new dot anywhere on the new curve (not at its ends). It starts with one life: two of its three lives are used by the curve passing through it.
- **S5** A dot with no lives left is **full**; no curve may end on it.
- **S6** A game with n dots lasts at least 2n and at most 3n − 1 moves. How long it lasts depends on the players' choices, so the game is a real contest.

## Brussels Sprouts

- **B1** The board starts with n **Crosses** (1 to 5; default 2). Each has four free **Arms**.
- **B2** A **Move** joins two **Free ends** with a curve. They may belong to the same cross (a loop).
- **B3** The player then draws a **Stroke** across the new curve, making a new cross whose two remaining arms are free, one on each side of the curve.
- **B4** Every game lasts exactly **5n − 2** moves, however it is played. So the **first player wins when n is odd** and the **second player wins when n is even**; nothing decided during the game changes this.

| Crosses (n) | Moves (5n − 2) | Winner |
|---|---|---|
| 1 | 3 | First player |
| 2 | 8 | Second player |
| 3 | 13 | First player |
| 4 | 18 | Second player |
| 5 | 23 | First player |

## Consequences for the app

- **A1** Brussels Sprouts may show an exact "moves left" counter (5n − 2 minus moves played). Its result sheet and the full rules reveal the trick (B4); the How to play steps don't spoil it.
- **A2** The **Computer** is a real opponent only in Sprouts, where it searches ahead. Its **Difficulty** is easy or normal (default): easy plays uniformly random legal moves; normal searches ahead and plays the best move it finds within its time budget (about 2 seconds a move), so it takes a winning move whenever it finds one. In Brussels Sprouts there is no difficulty: it plays any legal move, because skill can't change the result (B4).
- **A3** Leaving a game asks for confirmation first. Unfinished games are not recorded in history; finished games are, with their final board.

_Sources: S1–S6 and B1–B4 per [`docs/research/brussels-sprouts-rules.md`](../research/brussels-sprouts-rules.md) (Wikipedia, MathWorld, Ji & Propp). The ranges for n (S1, B1) are product choices, not rules of the game._
