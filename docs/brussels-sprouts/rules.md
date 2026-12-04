# Brussels Sprouts: game rules

The rules the game engine implements. Terms are defined in [`GLOSSARY.md`](../../GLOSSARY.md); sources and proofs are in [`docs/research/brussels-sprouts-rules.md`](../research/brussels-sprouts-rules.md).

## Setup

- **R1** The board starts with n **Starting crosses**, placed apart from each other. Each has four free **Arms**.
- **R2** Two players take turns. Who moves first is decided before the game starts.

## A move

- **R3** A **Move** joins two **Free ends** with one **Curve**.
- **R4** The two free ends may belong to different **Crosses** or to the same cross. Joining two arms of the same cross makes a loop.
- **R5** The **Curve** must not cross itself, any existing curve, or any **Cross** (arms included). It touches the drawing only at its two ends.
- **R6** Both free ends must face into the same **Region**. Otherwise no legal curve can join them.
- **R7** The player then draws a **Stroke** across the new curve, making a new **Cross** on it. The cross's two remaining **Arms** are free, one on each side of the curve.
- **R8** The same two free ends joined by curves that go a different way around the drawing are different moves: they split the regions differently.

## End and winner

- **R9** The game ends when no legal move remains, i.e. no **Region** holds two or more **Free ends**.
- **R10** **Normal play**: the player who made the last move wins.
- **R11** Every game lasts exactly **5n − 2** moves, however it is played. So under normal play the **first player wins when n is odd** and the **second player wins when n is even**. This is a mathematical fact, not a rule to enforce; see the research file for the proof.

| Starting crosses (n) | Moves (5n − 2) | Winner, normal play |
|---|---|---|
| 1 | 3 | First player |
| 2 | 8 | Second player |
| 3 | 13 | First player |
| 4 | 18 | Second player |

## Consequences for the app

- **R12** The moves-remaining counter (5n − 2 minus moves played) is exact and may be shown.
- **R13** Skill can't change the result (R11), so any "difficulty" for the computer can only change how it plays (e.g. how it draws), not whether it wins.

_Open: which variant the app ships, if any (misère, mixed dots and crosses, or plain Sprouts). This is being decided in the app-shell grilling._
