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
    back: 'Bentornato',
    resume: 'Riprendi',
    newGame: 'Nuova partita',
    unfinished: 'Partita in sospeso',
    inProgress: '{{game}} · {{player1}} contro {{player2}} · mossa {{move}}',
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
  language: {
    button: 'Lingua',
    menu: 'Lingua',
  },
};
