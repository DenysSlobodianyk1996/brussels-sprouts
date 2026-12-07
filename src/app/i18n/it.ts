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
  },
  game: {
    board: 'Plancia di gioco',
  },
  games: {
    tabs: 'Gioco',
    sprouts: 'Sprouts',
    brussels: 'Brussels Sprouts',
  },
  info: {
    close: 'Chiudi',
    fullRules: 'Regole complete',
  },
  rules: {
    title: 'Regole',
    back: 'Indietro',
    sprouts: {
      setupTitle: 'Preparazione',
      setup:
        'Si parte con n punti, da 2 a 6. Ogni punto ha tre vite. Due giocatori muovono a turno; chi inizia è scelto a caso.',
      moveTitle: 'Una mossa',
      move: 'Traccia una curva tra due punti che hanno ancora vite, o da un punto a sé stesso. La curva non deve incrociare sé stessa, un’altra curva o un punto, e i suoi due estremi devono affacciarsi sulla stessa regione. Ogni estremo usa una vita, quindi un anello ne usa due.',
      markTitle: 'Il nuovo punto',
      mark: 'Poi metti un nuovo punto sulla tua curva, lontano dagli estremi. Gli resta una vita: la curva che lo attraversa ne ha usate due.',
      endTitle: 'La fine',
      end: 'Un punto senza vite è pieno. Se non hai più mosse valide, hai perso: vince chi ha mosso per ultimo.',
      lengthTitle: 'Quanto dura',
      length:
        'Una partita con n punti dura almeno 2n e al massimo 3n − 1 mosse. La durata dipende dalle vostre scelte: è una vera sfida.',
    },
    brussels: {
      setupTitle: 'Preparazione',
      setup:
        'Si parte con n croci, da 1 a 5. Ogni croce ha quattro bracci liberi. Due giocatori muovono a turno; chi inizia è scelto a caso.',
      moveTitle: 'Una mossa',
      move: 'Unisci due estremi liberi con una curva che non incrocia nulla. I due estremi devono affacciarsi sulla stessa regione; possono appartenere alla stessa croce.',
      markTitle: 'Il trattino',
      mark: 'Poi traccia un trattino attraverso la curva: una nuova croce i cui due bracci liberi puntano ai due lati della curva.',
      endTitle: 'La fine',
      end: 'Quando nessuna coppia di estremi liberi condivide una regione, la partita è finita. Vince chi ha mosso per ultimo.',
      trickTitle: 'Il trucco',
      trick:
        'Ogni partita dura esattamente 5n − 2 mosse, comunque si giochi. Con un numero dispari di croci vince sempre il primo giocatore; con un numero pari, il secondo. Con 2 croci sono 8 mosse, quindi vince sempre il secondo giocatore.',
      table: 'Mosse e vincitore secondo il numero di croci',
      crosses: 'Croci (n)',
      moves: 'Mosse (5n − 2)',
      winner: 'Vincitore',
      first: 'Primo giocatore',
      second: 'Secondo giocatore',
    },
  },
  howTo: {
    title: 'Come si gioca',
    steps: 'Passi del gioco',
    previous: 'Passo precedente',
    next: 'Passo successivo',
    play: 'Avvia',
    pause: 'Pausa',
    playSteps: 'Avvia i passi',
    pauseSteps: 'Metti in pausa i passi',
    board: {
      step1: 'Posizione iniziale',
      step2: 'Una linea unisce due segni',
      step3: 'Un nuovo segno sulla linea',
      step4: 'Una linea che ne incrocia un’altra non è ammessa',
      step5: 'L’altro giocatore risponde',
    },
    sprouts: {
      step1: 'Ogni punto accetta tre linee.',
      step2: 'Unisci due punti con una linea.',
      step3: 'Aggiungi un nuovo punto sulla tua linea.',
      step4: 'Le linee non si incrociano mai.',
      step5: 'Vince l’ultimo che riesce a muovere.',
    },
    brussels: {
      step1: 'Ogni croce ha quattro bracci liberi.',
      step2: 'Unisci due estremi liberi con una curva.',
      step3: 'Un trattino sopra crea una nuova croce.',
      step4: 'Le linee non si incrociano mai.',
      step5: 'Vince l’ultimo che riesce a muovere.',
    },
  },
  language: {
    button: 'Lingua',
    menu: 'Lingua',
  },
};
