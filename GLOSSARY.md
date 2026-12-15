# Brussels Sprouts

Two offline pencil-and-paper topology games for two players, played on one device or against the computer.

## Language

### Games and players

**Game**:
One of the two rule sets the app offers: **Sprouts** (the default, a real contest) or **Brussels Sprouts** (its trick sibling, whose result is fixed from the start).
_Avoid_: Mode, variant, level

**Opponent**:
Who player 1 plays against: the **Computer** (default) or a **Friend** on the same device.
_Avoid_: Mode, AI, bot, CPU

**Difficulty**:
How hard the **Computer** plays in Sprouts: easy (uniformly random legal **Moves**) or normal (default; searches ahead and plays the best **Move** it finds within its time budget). Brussels Sprouts has none.
_Avoid_: Level, skill

**Player**:
One of the two sides in a game, with a name and a chalk colour.
_Avoid_: User, side

### The drawing

**Dot**:
The mark Sprouts starts with and adds on every move; it can take three curve ends in total.
_Avoid_: Spot, node, point, sprout

**Lives**:
How many more curve ends a **Dot** can take (three at the start). A dot with none left is **full**.
_Avoid_: Degree, connections, slots

**Cross**:
The mark Brussels Sprouts starts with and adds on every move: a point with four short **Arms**.
_Avoid_: Spot, sprout, seed, X

**Arm**:
One of a **Cross**'s short strokes. An arm is **free** until a **Curve** ends on it.
_Avoid_: Limb, end

**Free end**:
The tip of a free **Arm**: where a Brussels Sprouts **Curve** may start or finish.
_Avoid_: Open end, available arm

**Curve**:
The line a player draws in a **Move**, between two **Dots** or two **Free ends**. It never crosses itself, another curve, or a mark.
_Avoid_: Edge, stem, path

**Stroke**:
The short mark drawn across a new **Curve** in Brussels Sprouts, making a new **Cross** whose two new **Arms** point to either side of the curve.
_Avoid_: Bar, notch, crossbar

**Region**:
An area of the board bounded by **Curves** and marks. Two ends can be joined only if they face into the same region.
_Avoid_: Area, face, zone

### Play

**Move**:
Drawing one **Curve** plus its new mark (a **Dot** in Sprouts, a **Stroke** in Brussels Sprouts).
_Avoid_: Turn (a turn is whose move it is)

**Starting dots** / **Starting crosses**:
How many marks are on the board before the first **Move** (n). In Brussels Sprouts it alone fixes the game's length (5n − 2 moves) and so its winner.
_Avoid_: Board size

**Normal play**:
The player who makes the last **Move** wins. Both games use it.
_Avoid_: Standard mode

**History**:
The log of the last 20 finished games: players, winner, game, n, moves, who started, date, final board.
_Avoid_: Stats, scores, results
