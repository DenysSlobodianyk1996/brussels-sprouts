import type { Translations } from './translations';

/**
 * Italian. NEEDS NATIVE REVIEW: machine-assisted first draft (spec #5, out of scope to review here).
 */
export const it: Translations = {
  app: {
    title: 'Brussels Sprouts',
  },
  welcome: {
    title: 'Sprouts e Brussels Sprouts',
    pitch: 'Due giochi a matita. Una plancia, zero fortuna.',
    start: 'Inizia',
  },
  newGame: {
    title: 'Nuova partita',
    play: 'Gioca',
    game: 'Gioco',
    sprouts: 'Sprouts',
    brussels: 'Cavoletti di Bruxelles',
    opponent: 'Avversario',
    friend: 'Amico',
    computer: 'Computer',
    difficulty: 'Difficoltà',
    easy: 'Facile',
    strong: 'Forte',
    perfect: 'Perfetto',
    teaser:
      'Nei Cavoletti di Bruxelles il numero di croci decide il vincitore. Gioca per scoprire perché.',
    dots: 'Punti',
    crosses: 'Croci',
    fewerDots: 'Meno punti',
    moreDots: 'Più punti',
    fewerCrosses: 'Meno croci',
    moreCrosses: 'Più croci',
    player1: 'Giocatore 1',
    player2: 'Giocatore 2',
    you: 'Tu',
    player1Colour: 'Colore del giocatore 1',
    player2Colour: 'Colore del giocatore 2',
    yourColour: 'Il tuo colore',
  },
  chalk: {
    lime: 'Lime',
    pink: 'Rosa',
    sky: 'Cielo',
    lilac: 'Lilla',
    peach: 'Pesca',
    mint: 'Menta',
    lemon: 'Limone',
    coral: 'Corallo',
  },
  game: {
    board: 'Plancia di gioco',
    turn: '{{name}}, tocca a te',
    yourTurn: 'Tocca a te',
  },
  history: {
    title: 'Cronologia',
    recent: 'Partite recenti',
    allGames: 'Tutte le partite ({{count}})',
    empty: 'Ancora nessuna partita finita.',
    back: 'Indietro',
    vs: 'contro',
    won: 'Ha vinto {{name}}',
    youWon: 'Hai vinto',
    started: 'Ha iniziato {{name}}',
    youStarted: 'Hai iniziato tu',
    finalBoard: 'Tabellone finale',
    dots: 'Punti: {{count}}',
    crosses: 'Croci: {{count}}',
    moves: 'Mosse: {{count}}',
    difficulty: 'Computer: {{difficulty}}',
  },
  language: {
    button: 'Lingua',
    menu: 'Lingua',
  },
};
