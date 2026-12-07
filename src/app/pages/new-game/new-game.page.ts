import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { Difficulty, Game, NewGameSettings, Opponent } from '../../settings/new-game-settings';
import { ChalkBoard } from '../../ui/chalk-board';
import { ChoiceOption, ChoiceToggle } from '../../ui/choice-toggle';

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
  { value: 'strong', key: 'newGame.strong' },
  { value: 'perfect', key: 'newGame.perfect' },
];

/** The New game sheet over an empty board (design screens 3 and 4). Every choice is remembered. */
@Component({
  selector: 'app-new-game-page',
  imports: [ChalkBoard, ChoiceToggle, RouterLink, TranslatePipe],
  template: `
    <app-chalk-board class="fixed inset-0 opacity-60" />
    <main
      class="fixed inset-x-0 bottom-0 mx-auto flex max-h-dvh max-w-md flex-col gap-2.5 overflow-y-auto rounded-t-sheet bg-sheet px-4 pt-3 pb-[max(var(--space-4),env(safe-area-inset-bottom))]"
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

      @if (settings.opponent() === 'computer') {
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
            <span aria-hidden="true">−</span>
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
            <span aria-hidden="true">+</span>
          </button>
        </span>
      </div>

      <a routerLink="/game" class="btn-primary mt-3">{{ 'newGame.play' | translate }}</a>
    </main>
  `,
})
export class NewGamePage {
  protected readonly settings = inject(NewGameSettings);
  protected readonly gameOptions = GAME_OPTIONS;
  protected readonly opponentOptions = OPPONENT_OPTIONS;
  protected readonly difficultyOptions = DIFFICULTY_OPTIONS;

  protected readonly asGame = (value: string) => value as Game;
  protected readonly asOpponent = (value: string) => value as Opponent;
  protected readonly asDifficulty = (value: string) => value as Difficulty;

  protected readonly stepper = computed(() =>
    this.settings.game() === 'sprouts'
      ? { label: 'newGame.dots', fewer: 'newGame.fewerDots', more: 'newGame.moreDots' }
      : { label: 'newGame.crosses', fewer: 'newGame.fewerCrosses', more: 'newGame.moreCrosses' },
  );
}
