import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { GameBeingPlayed } from '../../game-in-progress/game-being-played';
import { SproutsGame } from '../../game-in-progress/sprouts-game';
import { ChalkBoard } from '../../ui/chalk-board';
import { GameMenuButton } from '../../ui/game-menu';
import { HowToPlay } from '../../ui/how-to-play';
import { InfoButton } from '../../ui/info-panel';
import { mediaQuery } from '../../ui/media-query';
import { SproutsBoard } from '../../ui/sprouts-board';
import { TurnPill } from '../../ui/turn-pill';

/** From this width (tablets, phones held sideways) the board shares the screen with the rail. */
export const RAIL_BREAKPOINT = '(min-width: 640px)';

/**
 * The Game screen: a full-bleed chalk board and the turn pill of the first player. On a wide
 * screen a 300 px rail beside the board holds the turn pill, both players and How to play
 * (design screen 15). In Sprouts the players draw their Moves on the board in turn; the top bar
 * shows the Game and the move number, and the first move the coin toss.
 */
@Component({
  selector: 'app-game-page',
  imports: [
    ChalkBoard,
    GameMenuButton,
    HowToPlay,
    InfoButton,
    SproutsBoard,
    TranslatePipe,
    TurnPill,
  ],
  providers: [SproutsGame],
  template: `
    @let mover = players()[toMove()];
    @let name = mover.name || (mover.key | translate);
    @let turn =
      mover.chalk === null
        ? ('game.thinking' | translate)
        : addressesYou()
          ? ('game.yourTurn' | translate)
          : ('game.turn' | translate: { name });
    @let first = players()[sprouts.board().firstPlayer];
    @let firstName = first.name || (first.key | translate);
    <main class="fixed inset-0 flex">
      <div class="relative min-w-0 flex-1">
        @if (playing.game() === 'sprouts') {
          <app-sprouts-board
            class="size-full"
            [label]="'game.board' | translate"
            [board]="sprouts.board()"
            [chalks]="chalks()"
            [locked]="mover.chalk === null"
            [note]="
              sprouts.board().moves > 0
                ? null
                : youGoFirst()
                  ? { key: 'game.youGoFirst' }
                  : { key: 'game.goesFirst', params: { name: firstName } }
            "
            (move)="sprouts.play($event)"
          />
        } @else {
          <app-chalk-board class="size-full" [label]="'game.board' | translate" />
        }
        <p
          class="pointer-events-none absolute inset-x-16 top-[max(var(--space-3),env(safe-area-inset-top))] flex h-11 items-center justify-center font-hand text-h3"
        >
          {{
            'game.topBar'
              | translate: { game: (gameKey() | translate), move: sprouts.board().moves + 1 }
          }}
        </p>
        <app-game-menu-button
          class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] left-[max(var(--space-3),env(safe-area-inset-left))]"
        />
        <app-info-button
          class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] right-[max(var(--space-3),env(safe-area-inset-right))]"
          [game]="playing.game()"
        />
        @if (!wide()) {
          <app-turn-pill
            class="absolute inset-x-4 bottom-[max(var(--space-4),env(safe-area-inset-bottom))] mx-auto max-w-md"
            [text]="turn"
            [chalk]="mover.chalk"
          />
        }
      </div>
      @if (wide()) {
        <aside
          role="complementary"
          [attr.aria-label]="'game.rail' | translate"
          class="flex w-[300px] shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-line bg-ground pt-[max(20px,env(safe-area-inset-top))] pr-[max(20px,env(safe-area-inset-right))] pb-[max(20px,env(safe-area-inset-bottom))] pl-5"
        >
          <app-turn-pill [text]="turn" [chalk]="mover.chalk" />
          <ul
            role="list"
            [attr.aria-label]="'game.players' | translate"
            class="flex flex-col gap-2"
          >
            @for (player of players(); track $index) {
              <li
                class="text-body"
                [attr.data-chalk]="player.chalk ?? 'dim'"
                [style.color]="'var(--chalk-' + (player.chalk ?? 'dim') + ')'"
              >
                {{ player.name || (player.key | translate) }}
              </li>
            }
          </ul>
          <h2 class="font-hand text-h3">{{ 'howTo.title' | translate }}</h2>
          @switch (playing.game()) {
            @case ('sprouts') {
              <app-how-to-play game="sprouts" />
            }
            @case ('brussels') {
              <app-how-to-play game="brussels" />
            }
          }
        </aside>
      }
    </main>
  `,
})
export class GamePage {
  /** The saved game in progress when there is one, else the game just started on the sheet. */
  protected readonly playing = inject(GameBeingPlayed);

  /** Tablet or phone in landscape: the rail sits beside the board. */
  protected readonly wide = mediaQuery(RAIL_BREAKPOINT);

  protected readonly sprouts = inject(SproutsGame);

  /** Whose Move it is: 0 = player 1, 1 = player 2. */
  protected readonly toMove = computed(() => this.sprouts.board().turn);

  /** Against the Computer, a nameless player 1 is simply "you". */
  protected readonly addressesYou = computed(
    () => this.toMove() === 0 && !this.playing.players()[0].name && this.playing.vsComputer(),
  );

  protected readonly gameKey = computed(() =>
    this.playing.game() === 'sprouts' ? 'newGame.sprouts' : 'newGame.brussels',
  );

  /** The chalk each player draws in; `dim` for the Computer. */
  protected readonly chalks = computed(
    () => this.playing.players().map((p) => p.chalk ?? 'dim') as [string, string],
  );

  /** C1: against the Computer, a nameless player 1 who won the toss is told "you go first". */
  protected readonly youGoFirst = computed(
    () =>
      this.sprouts.board().firstPlayer === 0 &&
      !this.playing.players()[0].name &&
      this.playing.vsComputer(),
  );

  /** Both players as the rail lists them: a typed name, else a translation key. */
  protected readonly players = computed(() => {
    const [first, second] = this.playing.players();
    const vsComputer = this.playing.vsComputer();
    return [
      { ...first, key: vsComputer ? 'newGame.you' : 'newGame.player1' },
      { ...second, key: vsComputer ? 'newGame.computer' : 'newGame.player2' },
    ];
  });
}
