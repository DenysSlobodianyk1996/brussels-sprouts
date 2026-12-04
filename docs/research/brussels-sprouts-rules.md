# Brussels Sprouts: rules research

Researched 2026-12-04. Every claim carries a source tag such as **[WP]**. These tags refer to the list in section 7. A claim tagged **[derived]** is my own reasoning from the sourced rules, not a quote, and a claim tagged **[unverified]** is commonly repeated but could not be confirmed from a fetched page.

---

## 0. Verdict on the project's current claim

> "players take turns drawing curves between crosses on a board, and the last player able to move wins."

This is **mostly correct but imprecise, and it leaves out the most important fact.**

| Part of claim | Status |
|---|---|
| Players take turns | Correct. It is a two-player impartial game [MW]. |
| "drawing curves between crosses" | **Imprecise.** A curve joins two **free ends (arms)**, not two crosses. The two arms may belong to the same cross [CUNY]. Each move must also **add a new cross** by drawing a short stroke across the new curve [WP][MW][JP]. |
| "last player able to move wins" | Correct for **normal play** [MW][CUNY][Cornell]. A misère variant (last mover loses) can also be defined; see section 3. |
| (omitted) | **The winner is fixed before the game starts.** Every game lasts exactly **5n − 2** moves, so the first player wins when n is odd and the second player wins when n is even, whatever either player does [WP][MW][CUNY]. |

Suggested wording: *"Players take turns joining two free arms with a curve that crosses no existing line, then drawing a short stroke across it to make a new cross. The last player able to move wins. Every game lasts exactly 5n − 2 moves, so the winner depends only on the number of starting crosses."*

---

## 1. Setup

- The game starts with **n crosses** drawn in the plane, separate from one another. Each cross has **four free ends ("arms")** [JP][MW][WP]. MathWorld requires n ≥ 1 [MW].
- A cross is a Sprouts spot with four free ends instead of three "lives" [WP].
- **Typical n:** No source fixes a standard n. Classroom material says to draw "a few" seeds [Cornell] or "a random collection of X's", and notes that more crosses mean a longer game [ProblemSite]. With n = 1 to 4 the game lasts 3, 8, 13 or 18 moves (5n − 2) [derived from MW]. A small n such as 2 or 3 is the practical choice for a paper or phone game [derived].
- Generalisation: Cornell's handout allows "seeds" with **any number of** short edges [Cornell]. By the same Euler argument as in section 3, n seeds with k arms each give a game of exactly (k+1)n − 2 moves, assuming each new cross still adds 2 arms [derived].

## 2. A move, precisely

A move has two parts [WP][MW][JP][CUNY]:

1. **Join two free ends with a curve.** "a free line at one cross to a free line at the **same or different** cross" [CUNY]. MathWorld: "joins two free arms with a curve" [MW]. Ji & Propp: "connects two arms with a simple curve" [JP].
2. **Mark the new curve.** Draw a short stroke ("bar", "notch", "transverse stroke") across the new curve. This creates a **new cross** with **two new free ends, one on each side of the curve** [JP][MW][WP].

### Legality constraints

| # | Constraint | Source |
|---|---|---|
| L1 | Both endpoints of the curve must be **free ends (arms)**, and each arm can be used only once. After use it is part of a curve and no longer free. | [WP][MW][JP] |
| L2 | The curve **must not cross any existing curve**. | [MW][JP][CUNY][Cornell] |
| L3 | The curve **must not cross itself** (a "simple curve"). | [MW][JP][CUNY] |
| L4 | The curve **must not pass through a cross**, which includes its arms and existing bars. | [CUNY] ("pass through previous lines or crosses") |
| L5 | The two arms **may belong to the same cross**. The curve then forms a loop through that cross and splits a region into two. | [CUNY]. MathWorld and Ji & Propp place no restriction on which arms may be joined [MW][JP]. |
| L6 | The two arms may belong to different crosses, including crosses in different connected pieces of the drawing. | [WP][MW][CUNY] |
| L7 | The new stroke goes on the new curve, at an interior point, and its two new arms point to **opposite sides** of the curve. | [JP] ("one on each side of the curve") |
| L8 | Because the curve and the stroke may not cross anything, the curve must stay inside **one region (face)** of the current drawing. So two arms can be joined only if they point into the same region. | [derived from L2–L4] |

Because a cross is drawn with fixed arm directions, each arm points into one specific region. This is where Brussels Sprouts differs from Sprouts: in Sprouts a spot with a spare life can be left in any adjacent direction [derived].

**Conservation:** each move uses 2 free ends and creates 2, so the number of free ends is always 4n [ProblemSite][derived].

## 3. End of game and the winner

- The game ends when no legal move remains [JP][ProblemSite].
- **Normal play** (the standard rule): the player who makes the last legal move wins [MW][CUNY][Cornell][ProblemSite].
- **Misère play** (last mover loses) is the standard variant of Sprouts [WP]. No fetched source discusses misère Brussels Sprouts specifically. It is well defined, and its outcome is also fixed (below) [derived].

### The "joke": exactly 5n − 2 moves

- "the game always ends after exactly 5n-2 moves!" and "Brussel Sprouts is a joke!" [CUNY]. Wikipedia calls it a "one player game" in Conway's sense, because the number of moves is fixed by the starting count and players cannot change the result [WP]. MathWorld says the total is 5n − 2 "regardless of the choices made" and cites Cairns & Chartarrayawadee (2007) [MW][CC].
- **Who wins (normal play):** 5n − 2 has the same parity as n. If n is odd, the number of moves is odd and the **first player wins**. If n is even, the **second player wins** [WP][MW].
- **Who wins (misère):** the result is reversed. The **first player wins when n is even** and the **second player wins when n is odd** [derived].

| n | Moves (5n − 2) | Normal-play winner | Misère winner |
|---|---|---|---|
| 1 | 3 | 1st | 2nd |
| 2 | 8 | 2nd | 1st |
| 3 | 13 | 1st | 2nd |
| 4 | 18 | 2nd | 1st |
| 5 | 23 | 1st | 2nd |

### Proof sketch (Euler characteristic)

MathWorld gives the core equation (n+m) − 2m + 4n = 2, which yields m = 5n − 2 [MW]. Ji & Propp: "By interpreting the game as a planar graph and using Euler's formula" [JP]. Cornell uses 2 = i − e + r, with i = crosses, e = curve segments and r = regions [Cornell]. The details below fill in that argument [derived]:

Let m be the number of moves in a finished game.

1. **Vertices:** V = n + m, since each move adds one cross.
2. **Edges:** E = 2m, since the new cross splits each move's curve into 2 edges. Free arms can be ignored: counting each arm as a leaf vertex plus an edge adds the same amount to V and to E.
3. **Faces:** F = 4n.
   - *Invariant:* every region contains at least one free end of every connected piece of the drawing that borders it. This holds at the start. When a curve splits a region, the stroke puts one new arm into each half. When a curve merges two pieces without splitting a region, both new arms go into that region.
   - *At the end:* a region with two free ends would still allow a move, because the two arms could be joined inside it. So every final region holds **exactly one** free end, and F equals the number of free ends, which is always 4n.
   - *Connectivity:* the invariant also shows the final drawing is **connected**. A region bordering two pieces would hold at least two free ends.
4. **Euler's formula** for a connected plane graph: V − E + F = 2, so (n + m) − 2m + 4n = 2, which gives **m = 5n − 2**.

The game also always terminates. The total is fixed, but this also follows because the free-end count stays at 4n while V and E keep growing on a sphere [derived].

## 4. Implications for a digital version

### The outcome is predetermined, in both normal and misère play

- The move count is fixed at 5n − 2 whatever the players do [WP][MW]. **Both normal and misère outcomes are fixed by the parity of n.** Switching to misère only swaps which seat wins; the result is still predetermined [derived].
- So there is **no strategy** in the game-theory sense. Wikipedia says players cannot affect the result [WP]. As a competitive game it is a "joke" or puzzle [CUNY].

### What can make it playable anyway [derived; product options, not rules]

- **Reveal-the-joke design:** play it as a curiosity or teaching toy, where players discover that the winner was fixed. This is how the sources use it, as a classroom Euler-characteristic exercise [Cornell][CUNY].
- **Let players choose n or the seat:** the choice of n, or of who moves first, is the only decision that matters. Making it explicit, such as "you pick n, opponent picks seat", is honest.
- **Add a scoring layer** that does not depend on who moves last, such as time or aesthetics. This changes the game and should be labelled as a variant.
- **Mixed Sprouts / Brussels Sprouts variant:** start with dots or crosses, and on each move add either a dot or a cross [WP]. This creates real choices, and its analysis is open for n > 1 [WP]. It is the strongest option if a real contest is wanted.
- **Plain Sprouts** (spots with 3 lives) is a real strategic game [WP], if the product can widen its scope.

### What an AI opponent can and cannot do [derived]

- **Cannot:** change the winner. No search depth, heuristic or "difficulty" setting matters, because every legal sequence has the same length. A difficulty slider would be fake.
- **Can:** produce **legal** moves (pick two arms in a shared region and choose how the curve divides the region's contents), make moves that look natural, and act as a rules reference or validator.
- **Can:** explain or demonstrate the 5n − 2 invariant, for example with a "moves remaining" counter (5n − 2 − moves played), which is exact.

### Topological edge cases a drawing UI must handle [derived from L1–L8]

1. **Region (face) tracking.** Legal pairs are arms pointing into the same face. The app needs a planar-map model (a rotation system, half-edge or combinatorial map) that records which face each arm points into. Pixel geometry alone is not enough.
2. **Which side the new arms go.** The two new arms always go to opposite sides of the new curve [JP]. If the curve **splits** a face, one new arm goes into each new face. If the curve **joins two different pieces** of the drawing, no face splits and both new arms land in the same face.
3. **Same-cross loops** are legal [CUNY]. A curve from one arm of a cross to another arm of the same cross encloses a region. The cross's other arms may then end up inside or outside it, depending on which arms were joined and which way the loop goes.
4. **Curves that go around crosses or pieces.** When a curve splits a face, the player chooses which of the face's other arms and pieces go on each side. Different routings between the same two arms are therefore **different moves** with different results. The UI must either let the user draw freehand and infer the partition, or offer the partition as a choice.
5. **Enclosing regions and nested pieces.** A loop can surround whole separate pieces of the drawing (pieces with no common edge). The face model must support faces with several boundary components (holes).
6. **The outer face** is a normal face. Curves may go around the whole drawing.
7. **No crossing of arms or bars.** Free arm stubs and bars are part of the drawing (L4), so hit-testing must treat them as obstacles, not only the curves.
8. **Arm direction matters.** Each arm leaves its cross in a fixed direction, so a curve must start along the arm's direction and must not leave through a different "slot" of the cross.
9. **Placing the new stroke.** It must sit on the interior of the new curve, not at an endpoint or on an old cross. Its arms must be short enough to cross nothing.
10. **End detection.** The game is over when every face contains at most one free end [derived from the proof]. This is cheap to check, and it always coincides with move 5n − 2, which is a useful assertion for tests.

## 5. Terminology in the sources

| Concept | Terms used | Sources | Most standard |
|---|---|---|---|
| Starting mark | cross | [WP][MW][JP][CUNY][ProblemSite] | **cross**. "Seed" appears in Cornell [Cornell], "X" in ProblemSite [ProblemSite], "spot" is the Sprouts term [WP]. |
| Unused stub | free end [WP]; free arm / arm [MW][JP]; free line [CUNY]; cross-bar [ProblemSite]; free line segment [Cornell] | | **free end** or **arm**. "Arm" is used by MathWorld and Ji & Propp; "free end" by Wikipedia. |
| Joining stroke | curve [WP][MW][JP]; line [WP][CUNY][ProblemSite] | | **curve** |
| New mark on curve | short stroke across [WP]; transverse stroke [MW]; notch [JP]; bar [CUNY]; cross-bar [ProblemSite] | | No single standard term. "Stroke" or "crossbar" both work; the result is a new **cross**. |
| Area bounded by curves | region | [Cornell] | **region** (or **face**, in graph terms) |
| Sprouts counterpart | spot, lives | [WP] | "spot" or "sprout" belongs to Sprouts, not Brussels Sprouts |

Recommendation: **cross**, **arm** (or free end), **curve**, **region**. "Arm" is short and appears in both the MathWorld and arXiv sources.

## 6. Variants

- **Misère:** last mover loses. The outcome is still fixed and simply reversed [derived]. Misère Sprouts is a real, actively studied game [WP].
- **Mixed dots and crosses:** start with any mix of dots and crosses, and add either a dot or a cross along each new line. Analysis is incomplete for n > 1 [WP].
- **Seeds with k arms:** Cornell's handout allows any number of edges per seed [Cornell]. The length is fixed at (k+1)n − 2 if each move still adds a 4-arm cross [derived].
- **"Cloves":** Cairns & Chartarrayawadee's paper is titled "Brussels Sprouts and Cloves" [CC]. The full text was not fetched, so the details of the Cloves variant are **[unverified]**.
- **Relation to Sprouts:** Sprouts was invented by John H. Conway and Michael S. Paterson at Cambridge in the early 1960s [WP]. It starts with spots of 3 lives, and a move joins two spots (or a spot to itself) and adds a new spot on the line [WP]. A Sprouts game with n spots lasts at most 3n − 1 and at least 2n moves, so it is a genuine strategic game [WP]. Brussels Sprouts is credited to Conway [CUNY]; the Numberphile listing credits John Conway as co-inventor [Numberphile]. The common attribution to Conway **and Paterson** for Brussels Sprouts specifically is **[unverified]**: Wikipedia's Brussels Sprouts section names no inventor [WP]. Martin Gardner's July 1967 *Scientific American* column, "Of sprouts and Brussels sprouts", is the classic popular source [SciAm][MW]. *Winning Ways* (Berlekamp, Conway, Guy) is cited by Wikipedia for Sprouts [WP], but its text was not fetched.

## 7. Sources

- **[WP]** Wikipedia, "Sprouts (game)", including the Brussels Sprouts section: https://en.wikipedia.org/wiki/Sprouts_(game)
- **[MW]** Weisstein, E. W., "Brussels Sprouts", *MathWorld*: https://mathworld.wolfram.com/BrusselsSprouts.html
- **[JP]** Ji, C. & Propp, J., "Brussels Sprouts, Noncrossing Trees, and Parking Functions", arXiv:1805.03608: https://arxiv.org/abs/1805.03608 (read via https://ar5iv.labs.arxiv.org/html/1805.03608)
- **[CC]** Cairns, G. & Chartarrayawadee, K., "Brussels Sprouts and Cloves", *Mathematics Magazine* 80 (2007) 46–58, https://doi.org/10.1080/0025570X.2007.11953450. Cited via MathWorld; full text not fetched.
- **[Cornell]** Cornell Math Explorers' Club, "Brussels Sprouts and the Euler Characteristic": https://pi.math.cornell.edu/~mec/2006-2007/Games/sprouts.html
- **[CUNY]** York College CUNY, "Sprouts!" math tidbit (10/19/2001): http://web.york.cuny.edu/~malk/tidbits/tidbit-sprouts.html
- **[ProblemSite]** The Problem Site, "Brussels Sprouts" lesson plan: https://theproblemsite.com/lesson-plans/math/problem-solving/strategy-games/brussels-sprouts
- **[SciAm]** Gardner, M., "Mathematical Games: Of sprouts and Brussels sprouts, games with a topological flavor", *Scientific American*, July 1967: https://www.scientificamerican.com/article/mathematical-games-1967-07/ (only the title and subtitle were readable)
- **[Numberphile]** Numberphile, "Brussels Sprouts" (Teena Gerhardt): https://numberphile.com/videos/brussels-sprouts (only the listing page was readable)

Not reachable during research: cut-the-knot (404), Encyclopedia of Mathematics (502), *Winning Ways* (no online text), the Cornell 1300 PDF (no text extractor available), and the UF math-circle PDF (timeout).
