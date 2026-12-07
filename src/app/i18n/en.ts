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
  language: {
    button: 'Language',
    menu: 'Language',
  },
} as const;
