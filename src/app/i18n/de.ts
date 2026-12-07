import type { Translations } from './translations';

/**
 * German. NEEDS NATIVE REVIEW: machine-assisted first draft (spec #5, out of scope to review here).
 */
export const de: Translations = {
  app: {
    title: 'Brussels Sprouts',
  },
  welcome: {
    title: 'Sprouts & Brussels Sprouts',
    pitch: 'Zwei Bleistiftspiele. Ein Brett, kein Glück.',
    start: 'Starten',
  },
  newGame: {
    title: 'Neues Spiel',
    play: 'Spielen',
    game: 'Spiel',
    sprouts: 'Sprouts',
    brussels: 'Brussels Sprouts',
    opponent: 'Gegner',
    friend: 'Freund',
    computer: 'Computer',
    difficulty: 'Schwierigkeit',
    easy: 'Leicht',
    strong: 'Stark',
    perfect: 'Perfekt',
    teaser:
      'Bei Brussels Sprouts entscheidet die Zahl der Kreuze über den Sieg. Spiel und finde heraus, warum.',
    dots: 'Punkte',
    crosses: 'Kreuze',
    fewerDots: 'Weniger Punkte',
    moreDots: 'Mehr Punkte',
    fewerCrosses: 'Weniger Kreuze',
    moreCrosses: 'Mehr Kreuze',
    player1: 'Spieler 1',
    player2: 'Spieler 2',
    you: 'Du',
    player1Colour: 'Farbe von Spieler 1',
    player2Colour: 'Farbe von Spieler 2',
    yourColour: 'Deine Farbe',
  },
  chalk: {
    lime: 'Limette',
    pink: 'Rosa',
    sky: 'Himmelblau',
    lilac: 'Flieder',
    peach: 'Pfirsich',
    mint: 'Minze',
    lemon: 'Zitrone',
    coral: 'Koralle',
  },
  game: {
    board: 'Spielbrett',
    turn: '{{name}}, du bist dran',
    yourTurn: 'Du bist dran',
  },
  history: {
    title: 'Verlauf',
    recent: 'Letzte Spiele',
    allGames: 'Alle Spiele ({{count}})',
    empty: 'Noch keine beendeten Spiele.',
    back: 'Zurück',
    vs: 'gegen',
    won: '{{name}} hat gewonnen',
    youWon: 'Du hast gewonnen',
    started: '{{name}} hat angefangen',
    youStarted: 'Du hast angefangen',
    finalBoard: 'Endstand',
    dots: 'Punkte: {{count}}',
    crosses: 'Kreuze: {{count}}',
    moves: 'Züge: {{count}}',
    difficulty: 'Computer: {{difficulty}}',
  },
  language: {
    button: 'Sprache',
    menu: 'Sprache',
  },
};
