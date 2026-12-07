import { Component, computed, inject, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { HistoryEntry, HistoryPlayer } from '../history/game-history';
import { AppLanguage } from '../i18n/language';
import { CurveChalks, FinalBoard } from './final-board';

/** A player as History shows them: their own name, or a translation key when they have none. */
interface ShownPlayer {
  readonly name: string;
  readonly key: string;
  /** Chalk name, or `dim` for the Computer. */
  readonly chalk: string;
  /** A nameless player 1 against the Computer: "You", with its own verb forms. */
  readonly isYou: boolean;
}

/**
 * One finished game (design screen 16): both players in their chalk, the winner, Game and date.
 * Tapped open, it shows the final board and the details: starting n, moves, Difficulty, who started.
 */
@Component({
  selector: 'app-history-entry',
  imports: [FinalBoard, TranslatePipe],
  template: `
    @let one = players()[0];
    @let two = players()[1];
    @let winner = players()[entry().winner];
    @let starter = players()[entry().startedBy];
    <div class="flex flex-col gap-2 rounded-card bg-board px-3 py-2.5">
      <button
        type="button"
        class="grid min-h-11 w-full grid-cols-[1fr_auto] items-center gap-x-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        <span class="text-body">
          <span [style.color]="'var(--chalk-' + one.chalk + ')'">{{
            one.name || (one.key | translate)
          }}</span>
          {{ 'history.vs' | translate }}
          <span [style.color]="'var(--chalk-' + two.chalk + ')'">{{
            two.name || (two.key | translate)
          }}</span><span class="sr-only">, </span>
        </span>
        <span class="row-span-2 text-meta text-muted"
          >{{
            winner.isYou
              ? ('history.youWon' | translate)
              : ('history.won' | translate: { name: winner.name || (winner.key | translate) })
          }}<span class="sr-only">, </span></span
        >
        <span class="text-meta text-muted">{{ gameKey() | translate }} · {{ finishedAt() }}</span>
      </button>
      @if (open()) {
        <app-final-board
          [board]="entry().board"
          [game]="entry().game"
          [chalks]="chalks()"
          [label]="'history.finalBoard' | translate"
        />
        <div class="grid grid-cols-2 gap-x-2.5 gap-y-1 text-meta text-chalk-dim">
          <p>
            {{
              (entry().game === 'sprouts' ? 'history.dots' : 'history.crosses')
                | translate: { count: entry().starting }
            }}
          </p>
          <p>{{ 'history.moves' | translate: { count: entry().moves } }}</p>
          <p>
            {{
              starter.isYou
                ? ('history.youStarted' | translate)
                : ('history.started'
                  | translate: { name: starter.name || (starter.key | translate) })
            }}
          </p>
          @if (difficultyKey(); as difficulty) {
            <p>
              {{ 'history.difficulty' | translate: { difficulty: difficulty | translate } }}
            </p>
          }
        </div>
      }
    </div>
  `,
  host: { class: 'block' },
})
export class HistoryEntryCard {
  readonly entry = input.required<HistoryEntry>();
  protected readonly open = signal(false);
  private readonly language = inject(AppLanguage);

  protected readonly players = computed(() => {
    const [one, two] = this.entry().players;
    const vsComputer = two.kind === 'computer';
    return [show(one, 'newGame.player1', vsComputer), show(two, 'newGame.player2', false)] as const;
  });

  protected readonly chalks = computed<CurveChalks>(() => [
    this.players()[0].chalk,
    this.players()[1].chalk,
  ]);

  protected readonly gameKey = computed(() =>
    this.entry().game === 'sprouts' ? 'newGame.sprouts' : 'newGame.brussels',
  );

  protected readonly difficultyKey = computed(() => {
    const two = this.entry().players[1];
    return two.kind === 'computer' && two.difficulty ? `newGame.${two.difficulty}` : null;
  });

  /** When the game finished, as a date and time in the app's language. */
  protected readonly finishedAt = computed(() =>
    new Intl.DateTimeFormat(this.language.current(), {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(this.entry().finishedAt)),
  );
}

function show(player: HistoryPlayer, fallbackKey: string, vsComputer: boolean): ShownPlayer {
  if (player.kind === 'computer') {
    return { name: '', key: 'newGame.computer', chalk: 'dim', isYou: false };
  }
  const name = player.name.trim();
  const isYou = !name && vsComputer;
  return { name, key: isYou ? 'newGame.you' : fallbackKey, chalk: player.chalk, isYou };
}
