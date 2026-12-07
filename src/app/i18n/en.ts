/**
 * English: the source of truth for every user-visible string.
 * Other languages are typed against this object (see `translations.ts`).
 */
export const en = {
  app: {
    title: 'Brussels Sprouts',
  },
  welcome: {
    title: 'Sprouts & Brussels Sprouts',
    pitch: 'Two pencil games. One board, no luck.',
    start: 'Start',
  },
  newGame: {
    title: 'New game',
    play: 'Play',
    game: 'Game',
    sprouts: 'Sprouts',
    brussels: 'Brussels Sprouts',
    opponent: 'Opponent',
    friend: 'Friend',
    computer: 'Computer',
    difficulty: 'Difficulty',
    easy: 'Easy',
    strong: 'Strong',
    perfect: 'Perfect',
    teaser: 'In Brussels Sprouts the number of crosses decides the winner. Play to find out why.',
    dots: 'Dots',
    crosses: 'Crosses',
    fewerDots: 'Fewer dots',
    moreDots: 'More dots',
    fewerCrosses: 'Fewer crosses',
    moreCrosses: 'More crosses',
    player1: 'Player 1',
    player2: 'Player 2',
    you: 'You',
    player1Colour: 'Player 1 colour',
    player2Colour: 'Player 2 colour',
    yourColour: 'Your colour',
  },
  chalk: {
    lime: 'Sprout lime',
    pink: 'Chalk pink',
    sky: 'Sky',
    lilac: 'Lilac',
    peach: 'Peach',
    mint: 'Mint',
    lemon: 'Lemon',
    coral: 'Coral',
  },
  game: {
    board: 'Game board',
    turn: '{{name}}, your move',
    yourTurn: 'Your move',
  },
  language: {
    button: 'Language',
    menu: 'Language',
  },
} as const;
