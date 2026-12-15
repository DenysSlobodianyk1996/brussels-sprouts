import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import {
  Difficulty,
  Game,
  NewGameSettings,
  Opponent,
  PlayerNumber,
} from '../../settings/new-game-settings';
import { GameInProgress } from '../../game-in-progress/game-in-progress';
import { ChalkBoard } from '../../ui/chalk-board';
import { ChalkSwatches } from '../../ui/chalk-swatches';
import { ChoiceOption, ChoiceToggle } from '../../ui/choice-toggle';
import { RecentGames } from '../../ui/recent-games';
import { Icon } from '../../ui/icon';
import { InfoButton } from '../../ui/info-panel';
import { LanguageButton } from '../../ui/language-button';

const GAME_OPTIONS: ChoiceOption[] = [
  { value: 'sprouts', key: 'newGame.sprouts' },
  { value: 'brussels', key: 'newGame.brussels' },
];
const OPPONENT_OPTIONS: ChoiceOption[] = [
  { value: 'friend', key: 'newGame.friend' },
  { value: 'computer', key: 'newGame.computer' },
];
const DIFFICULTY_OPTIONS: ChoiceOption[] = [
  { value: 'easy', key: 'newGame.easy' },
  { value: 'normal', key: 'newGame.normal' },
];

/**
 * The New game sheet over an empty board (design screens 3 and 4), under a header with Home, the
 * language button and the info button. Every choice is remembered.
 */
@Component({
  selector: 'app-new-game-page',
  imports: [
    Icon,
    ChalkBoard,
    ChalkSwatches,
    ChoiceToggle,
    InfoButton,
    LanguageButton,
    RecentGames,
    RouterLink,
    TranslatePipe,
  ],
  template: `
    <app-chalk-board class="fixed inset-0 opacity-60" />
    <header
      class="fixed inset-x-0 top-0 mx-auto flex max-w-md items-center justify-between pt-[max(var(--space-3),env(safe-area-inset-top))] pr-[max(var(--space-3),env(safe-area-inset-right))] pl-[max(var(--space-3),env(safe-area-inset-left))]"
    >
      <a routerLink="/" class="btn-round" [attr.aria-label]="'newGame.home' | translate">
        <app-icon name="home" />
      </a>
      <div class="flex gap-2">
        <app-language-button />
        <app-info-button [game]="settings.game()" />
      </div>
    </header>
    <main
      class="fixed inset-x-0 bottom-0 mx-auto flex max-h-[calc(100dvh_-_max(var(--space-3),env(safe-area-inset-top))_-_var(--space-3)_-_2.75rem)] max-w-md flex-col gap-2.5 overflow-y-auto rounded-t-sheet bg-sheet px-4 pt-3 pb-[max(var(--space-4),env(safe-area-inset-bottom))]"
    >
      <div class="h-1 w-10 shrink-0 self-center rounded-pill bg-handle" aria-hidden="true"></div>
      <h1 class="font-hand text-h2 leading-none font-bold">{{ 'newGame.title' | translate }}</h1>

      <app-choice-toggle
        [label]="'newGame.game' | translate"
        [options]="gameOptions"
        [value]="settings.game()"
        (picked)="settings.setGame(asGame($event))"
      />
      <app-choice-toggle
        [label]="'newGame.opponent' | translate"
        [options]="opponentOptions"
        [value]="settings.opponent()"
        (picked)="settings.setOpponent(asOpponent($event))"
      />

      @let vsComputer = settings.opponent() === 'computer';
      <label class="name-field">
        <span class="w-14 shrink-0">{{
          (vsComputer ? 'newGame.you' : 'newGame.player1') | translate
        }}</span>
        <input
          type="text"
          autocomplete="off"
          maxlength="20"
          [style.border-color]="'var(--chalk-' + settings.chalk1() + ')'"
          [value]="settings.name1()"
          (input)="typeName(1, $event)"
        />
      </label>
      <app-chalk-swatches
        [label]="(vsComputer ? 'newGame.yourColour' : 'newGame.player1Colour') | translate"
        [value]="settings.chalk1()"
        [taken]="vsComputer ? null : settings.chalk2()"
        (picked)="settings.setChalk(1, $event)"
      />

      @if (vsComputer) {
        <div class="flex items-center gap-2.5 rounded-input bg-board px-3 py-2.5 text-body">
          <span class="size-3 rounded-pill bg-chalk-dim" aria-hidden="true"></span>
          {{ 'newGame.computer' | translate }}
        </div>
      } @else {
        <label class="name-field">
          <span class="w-14 shrink-0">{{ 'newGame.player2' | translate }}</span>
          <input
            type="text"
            autocomplete="off"
            maxlength="20"
            [style.border-color]="'var(--chalk-' + settings.chalk2() + ')'"
            [value]="settings.name2()"
            (input)="typeName(2, $event)"
          />
        </label>
        <app-chalk-swatches
          [label]="'newGame.player2Colour' | translate"
          [value]="settings.chalk2()"
          [taken]="settings.chalk1()"
          (picked)="settings.setChalk(2, $event)"
        />
      }

      @if (vsComputer) {
        @if (settings.game() === 'sprouts') {
          <app-choice-toggle
            [label]="'newGame.difficulty' | translate"
            [options]="difficultyOptions"
            [value]="settings.difficulty()"
            (picked)="settings.setDifficulty(asDifficulty($event))"
          />
        } @else {
          <p class="text-meta leading-normal text-muted">{{ 'newGame.teaser' | translate }}</p>
        }
      }

      <div class="flex items-center justify-between text-body">
        <span aria-hidden="true">{{ stepper().label | translate }}</span>
        <span class="flex items-center gap-2.5">
          <button
            type="button"
            class="stepper-button"
            [attr.aria-label]="stepper().fewer | translate"
            [disabled]="settings.starting() <= settings.startingLimits().min"
            (click)="settings.changeStarting(-1)"
          >
            <app-icon name="minus" />
          </button>
          <output
            aria-live="polite"
            [attr.aria-label]="stepper().label | translate"
            class="w-6 text-center font-hand text-[28px] leading-none"
            >{{ settings.starting() }}</output
          >
          <button
            type="button"
            class="stepper-button"
            [attr.aria-label]="stepper().more | translate"
            [disabled]="settings.starting() >= settings.startingLimits().max"
            (click)="settings.changeStarting(1)"
          >
            <app-icon name="plus" />
          </button>
        </span>
      </div>

      <a routerLink="/game" class="btn-primary mt-3" (click)="inProgress.clear()">{{
        'newGame.play' | translate
      }}</a>
      <app-recent-games />
    </main>
  `,
})
export class NewGamePage {
  protected readonly settings = inject(NewGameSettings);
  /** Play starts a new game, so any unfinished one is given up. */
  protected readonly inProgress = inject(GameInProgress);
  protected readonly gameOptions = GAME_OPTIONS;
  protected readonly opponentOptions = OPPONENT_OPTIONS;
  protected readonly difficultyOptions = DIFFICULTY_OPTIONS;

  protected readonly asGame = (value: string) => value as Game;
  protected readonly asOpponent = (value: string) => value as Opponent;
  protected readonly asDifficulty = (value: string) => value as Difficulty;

  protected typeName(player: PlayerNumber, event: Event): void {
    this.settings.setName(player, (event.target as HTMLInputElement).value);
  }

  protected readonly stepper = computed(() =>
    this.settings.game() === 'sprouts'
      ? { label: 'newGame.dots', fewer: 'newGame.fewerDots', more: 'newGame.moreDots' }
      : { label: 'newGame.crosses', fewer: 'newGame.fewerCrosses', more: 'newGame.moreCrosses' },
  );
}
