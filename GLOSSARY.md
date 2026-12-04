# Brussels Sprouts

An offline pencil-and-paper topology game for two players, played on one device or against the computer.

## Language

### The drawing

**Cross**:
A point with four short **Arms**; the starting mark, and the mark every **Move** adds.
_Avoid_: Spot, sprout, seed, dot, X

**Arm**:
One of a **Cross**'s short strokes. An arm is **free** until a **Curve** ends on it.
_Avoid_: Limb, life, end

**Free end**:
The tip of a free **Arm**: the only place a **Curve** may start or finish.
_Avoid_: Open end, available arm

**Curve**:
The line a player draws to join two **Free ends**. It never crosses itself, another curve, or a **Cross**.
_Avoid_: Line, edge, stem, path

**Stroke**:
The short mark drawn across a new **Curve**, turning the curve's midpoint into a new **Cross** whose two new **Arms** point to either side of the curve.
_Avoid_: Bar, notch, crossbar

**Region**:
An area of the board bounded by **Curves** and **Crosses**. Two **Free ends** can be joined only if they face into the same region.
_Avoid_: Area, face, zone

### Play

**Move**:
Drawing one **Curve** plus its **Stroke**.
_Avoid_: Turn (a turn is whose move it is), line

**Starting crosses**:
The number of **Crosses** on the board before the first **Move** (n). It alone fixes how long the game lasts: 5n − 2 moves.
_Avoid_: Board size, level

**Normal play**:
The player who makes the last **Move** wins.
_Avoid_: Standard mode

**Misère play**:
The player who makes the last **Move** loses.
_Avoid_: Reverse mode, poison
