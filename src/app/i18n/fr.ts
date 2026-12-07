import type { Translations } from './translations';

/**
 * French. NEEDS NATIVE REVIEW: machine-assisted first draft (spec #5, out of scope to review here).
 */
export const fr: Translations = {
  app: {
    title: 'Brussels Sprouts',
  },
  welcome: {
    title: 'Sprouts et Brussels Sprouts',
    pitch: 'Deux jeux au crayon. Un plateau, aucun hasard.',
    start: 'Commencer',
  },
  newGame: {
    title: 'Nouvelle partie',
    play: 'Jouer',
    game: 'Jeu',
    sprouts: 'Sprouts',
    brussels: 'Choux de Bruxelles',
    opponent: 'Adversaire',
    friend: 'Ami',
    computer: 'Ordinateur',
    difficulty: 'Difficulté',
    easy: 'Facile',
    strong: 'Fort',
    perfect: 'Parfait',
    teaser:
      'Aux Choux de Bruxelles, le nombre de croix décide du gagnant. Jouez pour découvrir pourquoi.',
    dots: 'Points',
    crosses: 'Croix',
    fewerDots: 'Moins de points',
    moreDots: 'Plus de points',
    fewerCrosses: 'Moins de croix',
    moreCrosses: 'Plus de croix',
    player1: 'Joueur 1',
    player2: 'Joueur 2',
    you: 'Vous',
    player1Colour: 'Couleur du joueur 1',
    player2Colour: 'Couleur du joueur 2',
    yourColour: 'Votre couleur',
  },
  chalk: {
    lime: 'Citron vert',
    pink: 'Rose',
    sky: 'Ciel',
    lilac: 'Lilas',
    peach: 'Pêche',
    mint: 'Menthe',
    lemon: 'Citron',
    coral: 'Corail',
  },
  game: {
    board: 'Plateau de jeu',
    turn: '{{name}}, à vous de jouer',
    yourTurn: 'À vous de jouer',
  },
  history: {
    title: 'Historique',
    recent: 'Parties récentes',
    allGames: 'Toutes les parties ({{count}})',
    empty: 'Aucune partie terminée pour l’instant.',
    back: 'Retour',
    vs: 'contre',
    won: '{{name}} a gagné',
    youWon: 'Vous avez gagné',
    started: '{{name}} a commencé',
    youStarted: 'Vous avez commencé',
    finalBoard: 'Plateau final',
    dots: 'Points : {{count}}',
    crosses: 'Croix : {{count}}',
    moves: 'Coups : {{count}}',
    difficulty: 'Ordinateur : {{difficulty}}',
  },
  language: {
    button: 'Langue',
    menu: 'Langue',
  },
};
