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
  },
  game: {
    board: 'Spielbrett',
  },
  games: {
    tabs: 'Spiel',
    sprouts: 'Sprouts',
    brussels: 'Brussels Sprouts',
  },
  info: {
    close: 'Schließen',
    fullRules: 'Alle Regeln',
  },
  rules: {
    title: 'Regeln',
    back: 'Zurück',
    sprouts: {
      setupTitle: 'Aufbau',
      setup:
        'Es beginnt mit n Punkten, 2 bis 6. Jeder Punkt hat drei Leben. Zwei Spieler ziehen abwechselnd; wer beginnt, entscheidet das Los.',
      moveTitle: 'Ein Zug',
      move: 'Zieh eine Linie zwischen zwei Punkten mit freien Leben oder von einem Punkt zurück zu sich selbst. Die Linie darf weder sich selbst noch eine andere Linie oder einen Punkt kreuzen, und beide Enden müssen in dasselbe Gebiet zeigen. Jedes Ende kostet ein Leben, eine Schleife also zwei.',
      markTitle: 'Der neue Punkt',
      mark: 'Setz dann einen neuen Punkt auf deine Linie, nicht auf ihre Enden. Er hat noch ein Leben: Die Linie durch ihn hat zwei verbraucht.',
      endTitle: 'Das Ende',
      end: 'Ein Punkt ohne Leben ist voll. Wer keinen erlaubten Zug mehr hat, verliert: Wer zuletzt zieht, gewinnt.',
      lengthTitle: 'Wie lange',
      length:
        'Ein Spiel mit n Punkten dauert mindestens 2n und höchstens 3n − 1 Züge. Wie lange, hängt von euren Entscheidungen ab: Das Spiel ist ein echter Wettkampf.',
    },
    brussels: {
      setupTitle: 'Aufbau',
      setup:
        'Es beginnt mit n Kreuzen, 1 bis 5. Jedes Kreuz hat vier freie Arme. Zwei Spieler ziehen abwechselnd; wer beginnt, entscheidet das Los.',
      moveTitle: 'Ein Zug',
      move: 'Verbinde zwei freie Enden mit einer Linie, die nichts kreuzt. Beide Enden müssen in dasselbe Gebiet zeigen; sie dürfen zum selben Kreuz gehören.',
      markTitle: 'Der Querstrich',
      mark: 'Zieh dann einen kurzen Strich quer über die Linie: ein neues Kreuz, dessen zwei freie Arme zu beiden Seiten der Linie zeigen.',
      endTitle: 'Das Ende',
      end: 'Wenn keine zwei freien Enden mehr ein Gebiet teilen, ist das Spiel vorbei. Wer zuletzt zieht, gewinnt.',
      trickTitle: 'Der Trick',
      trick:
        'Jedes Spiel dauert genau 5n − 2 Züge, egal wie gespielt wird. Bei ungerader Zahl von Kreuzen gewinnt immer der erste Spieler, bei gerader der zweite. Mit 2 Kreuzen sind das 8 Züge, also gewinnt immer der zweite Spieler.',
      table: 'Züge und Gewinner nach Anzahl der Kreuze',
      crosses: 'Kreuze (n)',
      moves: 'Züge (5n − 2)',
      winner: 'Gewinner',
      first: 'Erster Spieler',
      second: 'Zweiter Spieler',
    },
  },
  howTo: {
    title: 'So wird gespielt',
    steps: 'Schritte der Anleitung',
    previous: 'Vorheriger Schritt',
    next: 'Nächster Schritt',
    play: 'Abspielen',
    pause: 'Pause',
    playSteps: 'Schritte abspielen',
    pauseSteps: 'Schritte anhalten',
    board: {
      step1: 'Startstellung',
      step2: 'Eine Linie verbindet zwei Zeichen',
      step3: 'Ein neues Zeichen auf der Linie',
      step4: 'Eine kreuzende Linie ist nicht erlaubt',
      step5: 'Der andere Spieler antwortet',
    },
    sprouts: {
      step1: 'Jeder Punkt nimmt drei Linien auf.',
      step2: 'Verbinde zwei Punkte mit einer Linie.',
      step3: 'Setz einen neuen Punkt auf deine Linie.',
      step4: 'Linien kreuzen sich nie.',
      step5: 'Wer zuletzt ziehen kann, gewinnt.',
    },
    brussels: {
      step1: 'Jedes Kreuz hat vier freie Arme.',
      step2: 'Verbinde zwei freie Enden mit einer Linie.',
      step3: 'Ein Querstrich darauf macht ein neues Kreuz.',
      step4: 'Linien kreuzen sich nie.',
      step5: 'Wer zuletzt ziehen kann, gewinnt.',
    },
  },
  language: {
    button: 'Sprache',
    menu: 'Sprache',
  },
};
