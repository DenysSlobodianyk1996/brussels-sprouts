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
  },
  game: {
    board: 'Game board',
  },
  games: {
    tabs: 'Game',
    sprouts: 'Sprouts',
    brussels: 'Brussels Sprouts',
  },
  info: {
    close: 'Close',
    fullRules: 'Full rules',
  },
  rules: {
    title: 'Rules',
    back: 'Back',
    sprouts: {
      setupTitle: 'Setup',
      setup:
        'Start with n dots, from 2 to 6. Each dot has three lives. Two players take turns; who goes first is chosen at random.',
      moveTitle: 'A move',
      move: 'Draw a curve between two dots that have lives left, or from a dot back to itself. The curve must not cross itself, another curve or a dot, and both its ends must face the same region. Each end uses one life, so a loop uses two.',
      markTitle: 'The new dot',
      mark: 'Then put a new dot on your curve, away from its ends. It has one life left: the curve through it used two.',
      endTitle: 'The end',
      end: 'A dot with no lives left is full. When you have no legal move, you have lost: the last player to move wins.',
      lengthTitle: 'How long',
      length:
        'A game with n dots lasts at least 2n and at most 3n − 1 moves. How long depends on your choices, so the game is a real contest.',
    },
    brussels: {
      setupTitle: 'Setup',
      setup:
        'Start with n crosses, from 1 to 5. Each cross has four free arms. Two players take turns; who goes first is chosen at random.',
      moveTitle: 'A move',
      move: 'Join two free ends with a curve that crosses nothing. Both ends must face the same region; they may belong to the same cross.',
      markTitle: 'The stroke',
      mark: 'Then draw a short stroke across the curve: a new cross whose two free arms point to either side of it.',
      endTitle: 'The end',
      end: 'When no two free ends share a region, the game is over. The last player to move wins.',
      trickTitle: 'The trick',
      trick:
        'Every game lasts exactly 5n − 2 moves, however it is played. With an odd number of crosses the first player always wins; with an even number, the second. With 2 crosses that is 8 moves, so the second player always wins.',
      table: 'Moves and winner by starting crosses',
      crosses: 'Crosses (n)',
      moves: 'Moves (5n − 2)',
      winner: 'Winner',
      first: 'First player',
      second: 'Second player',
    },
  },
  howTo: {
    title: 'How to play',
    steps: 'How to play steps',
    previous: 'Previous step',
    next: 'Next step',
    play: 'Play',
    pause: 'Pause',
    playSteps: 'Play the steps',
    pauseSteps: 'Pause the steps',
    board: {
      step1: 'Starting position',
      step2: 'A line joins two marks',
      step3: 'A new mark on the line',
      step4: 'A crossing line is not allowed',
      step5: 'The other player answers',
    },
    sprouts: {
      step1: 'Each dot takes three lines.',
      step2: 'Join two dots with a line.',
      step3: 'Add a new dot on your line.',
      step4: 'Lines never cross each other.',
      step5: 'Last player able to move wins.',
    },
    brussels: {
      step1: 'Each cross has four free arms.',
      step2: 'Join two free ends with a curve.',
      step3: 'A stroke on it makes a new cross.',
      step4: 'Lines never cross each other.',
      step5: 'Last player able to move wins.',
    },
  },
  language: {
    button: 'Language',
    menu: 'Language',
  },
} as const;
