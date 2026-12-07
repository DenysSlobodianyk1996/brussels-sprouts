import type { Translations } from './translations';

/**
 * Spanish. NEEDS NATIVE REVIEW: machine-assisted first draft (spec #5, out of scope to review here).
 */
export const es: Translations = {
  app: {
    title: 'Brussels Sprouts',
  },
  welcome: {
    title: 'Sprouts y Brussels Sprouts',
    pitch: 'Dos juegos de lápiz. Un tablero, sin suerte.',
    start: 'Empezar',
  },
  newGame: {
    title: 'Nueva partida',
    play: 'Jugar',
    game: 'Juego',
    sprouts: 'Sprouts',
    brussels: 'Coles de Bruselas',
    opponent: 'Rival',
    friend: 'Amigo',
    computer: 'Ordenador',
    difficulty: 'Dificultad',
    easy: 'Fácil',
    strong: 'Fuerte',
    perfect: 'Perfecto',
    teaser:
      'En Coles de Bruselas el número de cruces decide quién gana. Juega para descubrir por qué.',
    dots: 'Puntos',
    crosses: 'Cruces',
    fewerDots: 'Menos puntos',
    moreDots: 'Más puntos',
    fewerCrosses: 'Menos cruces',
    moreCrosses: 'Más cruces',
    player1: 'Jugador 1',
    player2: 'Jugador 2',
    you: 'Tú',
    player1Colour: 'Color del jugador 1',
    player2Colour: 'Color del jugador 2',
    yourColour: 'Tu color',
  },
  chalk: {
    lime: 'Lima',
    pink: 'Rosa',
    sky: 'Cielo',
    lilac: 'Lila',
    peach: 'Melocotón',
    mint: 'Menta',
    lemon: 'Limón',
    coral: 'Coral',
  },
  game: {
    board: 'Tablero de juego',
    turn: '{{name}}, te toca',
    yourTurn: 'Te toca',
  },
  history: {
    title: 'Historial',
    recent: 'Partidas recientes',
    allGames: 'Todas las partidas ({{count}})',
    empty: 'Aún no hay partidas terminadas.',
    back: 'Atrás',
    vs: 'contra',
    won: 'Ganó {{name}}',
    youWon: 'Ganaste',
    started: 'Empezó {{name}}',
    youStarted: 'Empezaste tú',
    finalBoard: 'Tablero final',
    dots: 'Puntos: {{count}}',
    crosses: 'Cruces: {{count}}',
    moves: 'Jugadas: {{count}}',
    difficulty: 'Ordenador: {{difficulty}}',
  },
  language: {
    button: 'Idioma',
    menu: 'Idioma',
  },
};
