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
  },
  game: {
    board: 'Tablero de juego',
  },
  games: {
    tabs: 'Juego',
    sprouts: 'Sprouts',
    brussels: 'Brussels Sprouts',
  },
  info: {
    close: 'Cerrar',
    fullRules: 'Reglas completas',
  },
  rules: {
    title: 'Reglas',
    back: 'Atrás',
    sprouts: {
      setupTitle: 'Preparación',
      setup:
        'Se empieza con n puntos, de 2 a 6. Cada punto tiene tres vidas. Dos jugadores mueven por turnos; quién empieza se sortea.',
      moveTitle: 'Una jugada',
      move: 'Traza una curva entre dos puntos con vidas, o de un punto a sí mismo. La curva no puede cruzarse a sí misma, ni otra curva, ni un punto, y sus dos extremos deben dar a la misma región. Cada extremo gasta una vida, así que un bucle gasta dos.',
      markTitle: 'El punto nuevo',
      mark: 'Después pon un punto nuevo sobre tu curva, lejos de sus extremos. Le queda una vida: la curva que lo atraviesa gastó dos.',
      endTitle: 'El final',
      end: 'Un punto sin vidas está lleno. Si no te queda ninguna jugada válida, pierdes: gana quien movió el último.',
      lengthTitle: 'Cuánto dura',
      length:
        'Una partida con n puntos dura al menos 2n y como mucho 3n − 1 jugadas. Lo que dure depende de vuestras decisiones: es una competición de verdad.',
    },
    brussels: {
      setupTitle: 'Preparación',
      setup:
        'Se empieza con n cruces, de 1 a 5. Cada cruz tiene cuatro brazos libres. Dos jugadores mueven por turnos; quién empieza se sortea.',
      moveTitle: 'Una jugada',
      move: 'Une dos extremos libres con una curva que no cruce nada. Los dos extremos deben dar a la misma región; pueden ser de la misma cruz.',
      markTitle: 'La raya',
      mark: 'Después traza una raya corta a través de la curva: una cruz nueva cuyos dos brazos libres apuntan a cada lado de la curva.',
      endTitle: 'El final',
      end: 'Cuando ningún par de extremos libres comparte una región, la partida termina. Gana quien movió el último.',
      trickTitle: 'El truco',
      trick:
        'Cada partida dura exactamente 5n − 2 jugadas, se juegue como se juegue. Con un número impar de cruces siempre gana el primer jugador; con uno par, el segundo. Con 2 cruces son 8 jugadas, así que siempre gana el segundo jugador.',
      table: 'Jugadas y ganador según las cruces iniciales',
      crosses: 'Cruces (n)',
      moves: 'Jugadas (5n − 2)',
      winner: 'Ganador',
      first: 'Primer jugador',
      second: 'Segundo jugador',
    },
  },
  howTo: {
    title: 'Cómo se juega',
    steps: 'Pasos del juego',
    previous: 'Paso anterior',
    next: 'Paso siguiente',
    play: 'Reproducir',
    pause: 'Pausa',
    playSteps: 'Reproducir los pasos',
    pauseSteps: 'Pausar los pasos',
    board: {
      step1: 'Posición inicial',
      step2: 'Una línea une dos marcas',
      step3: 'Una marca nueva en la línea',
      step4: 'No se permite una línea que cruce otra',
      step5: 'El otro jugador responde',
    },
    sprouts: {
      step1: 'Cada punto admite tres líneas.',
      step2: 'Une dos puntos con una línea.',
      step3: 'Añade un punto nuevo en tu línea.',
      step4: 'Las líneas nunca se cruzan.',
      step5: 'Gana el último que puede mover.',
    },
    brussels: {
      step1: 'Cada cruz tiene cuatro brazos libres.',
      step2: 'Une dos extremos libres con una curva.',
      step3: 'Una raya encima crea una cruz nueva.',
      step4: 'Las líneas nunca se cruzan.',
      step5: 'Gana el último que puede mover.',
    },
  },
  language: {
    button: 'Idioma',
    menu: 'Idioma',
  },
};
