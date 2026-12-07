import type { Translations } from './translations';

/**
 * Ukrainian. NEEDS NATIVE REVIEW: machine-assisted first draft (spec #5, out of scope to review here).
 */
export const uk: Translations = {
  app: {
    title: 'Брюссельська капуста',
  },
  welcome: {
    title: 'Паростки та Брюссельська капуста',
    pitch: 'Дві гри олівцем. Одне поле, жодного везіння.',
    start: 'Почати',
  },
  newGame: {
    title: 'Нова гра',
    play: 'Грати',
    game: 'Гра',
    sprouts: 'Паростки',
    brussels: 'Брюссельська капуста',
    opponent: 'Суперник',
    friend: 'Друг',
    computer: "Комп'ютер",
    difficulty: 'Складність',
    easy: 'Легко',
    strong: 'Сильно',
    perfect: 'Бездоганно',
    teaser:
      'У Брюссельській капусті переможця визначає кількість хрестиків. Зіграйте, щоб дізнатися чому.',
    dots: 'Точки',
    crosses: 'Хрестики',
    fewerDots: 'Менше точок',
    moreDots: 'Більше точок',
    fewerCrosses: 'Менше хрестиків',
    moreCrosses: 'Більше хрестиків',
    player1: 'Гравець 1',
    player2: 'Гравець 2',
    you: 'Ви',
    player1Colour: 'Колір гравця 1',
    player2Colour: 'Колір гравця 2',
    yourColour: 'Ваш колір',
  },
  chalk: {
    lime: 'Лайм',
    pink: 'Рожевий',
    sky: 'Небесний',
    lilac: 'Бузковий',
    peach: 'Персиковий',
    mint: "М'ятний",
    lemon: 'Лимонний',
    coral: 'Кораловий',
  },
  game: {
    board: 'Ігрове поле',
    turn: '{{name}}, ваш хід',
    yourTurn: 'Ваш хід',
  },
  history: {
    title: 'Історія',
    recent: 'Останні ігри',
    allGames: 'Усі ігри ({{count}})',
    empty: 'Ще немає завершених ігор.',
    back: 'Назад',
    vs: 'проти',
    won: 'Перемога: {{name}}',
    youWon: 'Ви перемогли',
    started: 'Перший хід: {{name}}',
    youStarted: 'Перший хід: ви',
    finalBoard: 'Фінальне поле',
    dots: 'Точки: {{count}}',
    crosses: 'Хрестики: {{count}}',
    moves: 'Ходи: {{count}}',
    difficulty: "Комп'ютер: {{difficulty}}",
  },
  language: {
    button: 'Мова',
    menu: 'Мова',
  },
};
