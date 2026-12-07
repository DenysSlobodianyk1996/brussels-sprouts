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
  },
  game: {
    board: 'Plateau de jeu',
  },
  games: {
    tabs: 'Jeu',
    sprouts: 'Sprouts',
    brussels: 'Brussels Sprouts',
  },
  info: {
    close: 'Fermer',
    fullRules: 'Règles complètes',
  },
  rules: {
    title: 'Règles',
    back: 'Retour',
    sprouts: {
      setupTitle: 'Mise en place',
      setup:
        'On commence avec n points, de 2 à 6. Chaque point a trois vies. Deux joueurs jouent à tour de rôle ; le premier est tiré au sort.',
      moveTitle: 'Un coup',
      move: 'Trace une courbe entre deux points qui ont encore des vies, ou d’un point vers lui-même. La courbe ne doit croiser ni elle-même, ni une autre courbe, ni un point, et ses deux bouts doivent donner sur la même région. Chaque bout coûte une vie, donc une boucle en coûte deux.',
      markTitle: 'Le nouveau point',
      mark: 'Place ensuite un nouveau point sur ta courbe, loin de ses bouts. Il lui reste une vie : la courbe qui le traverse en a pris deux.',
      endTitle: 'La fin',
      end: 'Un point sans vie est plein. Si tu n’as plus de coup permis, tu as perdu : le dernier à jouer gagne.',
      lengthTitle: 'La durée',
      length:
        'Une partie à n points dure au moins 2n et au plus 3n − 1 coups. La durée dépend de vos choix : c’est un vrai duel.',
    },
    brussels: {
      setupTitle: 'Mise en place',
      setup:
        'On commence avec n croix, de 1 à 5. Chaque croix a quatre bras libres. Deux joueurs jouent à tour de rôle ; le premier est tiré au sort.',
      moveTitle: 'Un coup',
      move: 'Relie deux bouts libres par une courbe qui ne croise rien. Les deux bouts doivent donner sur la même région ; ils peuvent appartenir à la même croix.',
      markTitle: 'Le trait',
      mark: 'Trace ensuite un petit trait en travers de la courbe : une nouvelle croix dont les deux bras libres partent de chaque côté.',
      endTitle: 'La fin',
      end: 'Quand plus aucune paire de bouts libres ne partage une région, la partie est finie. Le dernier à jouer gagne.',
      trickTitle: 'L’astuce',
      trick:
        'Chaque partie dure exactement 5n − 2 coups, quelle que soit la façon de jouer. Avec un nombre impair de croix, le premier joueur gagne toujours ; avec un nombre pair, c’est le second. Avec 2 croix, cela fait 8 coups : le second joueur gagne toujours.',
      table: 'Coups et gagnant selon le nombre de croix',
      crosses: 'Croix (n)',
      moves: 'Coups (5n − 2)',
      winner: 'Gagnant',
      first: 'Premier joueur',
      second: 'Second joueur',
    },
  },
  howTo: {
    title: 'Comment jouer',
    steps: 'Étapes du jeu',
    previous: 'Étape précédente',
    next: 'Étape suivante',
    play: 'Lire',
    pause: 'Pause',
    playSteps: 'Lire les étapes',
    pauseSteps: 'Mettre les étapes en pause',
    board: {
      step1: 'Position de départ',
      step2: 'Une ligne relie deux marques',
      step3: 'Une nouvelle marque sur la ligne',
      step4: 'Une ligne qui en croise une autre est interdite',
      step5: 'L’autre joueur répond',
    },
    sprouts: {
      step1: 'Chaque point accepte trois lignes.',
      step2: 'Relie deux points par une ligne.',
      step3: 'Ajoute un nouveau point sur ta ligne.',
      step4: 'Les lignes ne se croisent jamais.',
      step5: 'Le dernier à pouvoir jouer gagne.',
    },
    brussels: {
      step1: 'Chaque croix a quatre bras libres.',
      step2: 'Relie deux bouts libres par une courbe.',
      step3: 'Un trait dessus forme une nouvelle croix.',
      step4: 'Les lignes ne se croisent jamais.',
      step5: 'Le dernier à pouvoir jouer gagne.',
    },
  },
  language: {
    button: 'Langue',
    menu: 'Langue',
  },
};
