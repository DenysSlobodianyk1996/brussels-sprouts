import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { NewGameSettings } from '../../settings/new-game-settings';
import { ChalkBoard } from '../../ui/chalk-board';
import { GameMenuButton } from '../../ui/game-menu';
import { HowToPlay } from '../../ui/how-to-play';
import { InfoButton } from '../../ui/info-panel';
import { mediaQuery } from '../../ui/media-query';
import { TurnPill } from '../../ui/turn-pill';

/** From this width (tablets, phones held sideways) the board shares the screen with the rail. */
export const RAIL_BREAKPOINT = '(min-width: 640px)';

/**
 * The Game screen: a full-bleed chalk board and the turn pill of the first player. On a wide
 * screen a 300 px rail beside the board holds the turn pill, both players and How to play
 * (design screen 15). The board stays empty until the Game feature draws on it.
 */
@Component({
  selector: 'app-game-page',
  imports: [ChalkBoard, GameMenuButton, HowToPlay, InfoButton, TranslatePipe, TurnPill],
  template: `
    @let name = firstPlayerName() || ('newGame.player1' | translate);
    @let turn =
      addressesYou() ? ('game.yourTurn' | translate) : ('game.turn' | translate: { name });
    <main class="fixed inset-0 flex">
      <div class="relative min-w-0 flex-1">
        <app-chalk-board class="size-full" [label]="'game.board' | translate" />
        <app-game-menu-button
          class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] left-[max(var(--space-3),env(safe-area-inset-left))]"
        />
        <app-info-button
          class="absolute top-[max(var(--space-3),env(safe-area-inset-top))] right-[max(var(--space-3),env(safe-area-inset-right))]"
          [game]="settings.game()"
        />
        @if (!wide()) {
          <app-turn-pill
            class="absolute inset-x-4 bottom-[max(var(--space-4),env(safe-area-inset-bottom))] mx-auto max-w-md"
            [text]="turn"
            [chalk]="settings.chalk1()"
          />
        }
      </div>
      @if (wide()) {
        <aside
          role="complementary"
          [attr.aria-label]="'game.rail' | translate"
          class="flex w-[300px] shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-line bg-ground pt-[max(20px,env(safe-area-inset-top))] pr-[max(20px,env(safe-area-inset-right))] pb-[max(20px,env(safe-area-inset-bottom))] pl-5"
        >
          <app-turn-pill [text]="turn" [chalk]="settings.chalk1()" />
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
          @switch (settings.game()) {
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
  protected readonly settings = inject(NewGameSettings);

  /** Tablet or phone in landscape: the rail sits beside the board. */
  protected readonly wide = mediaQuery(RAIL_BREAKPOINT);

  /** Player 1 moves first until the Game feature tosses the coin. */
  protected readonly firstPlayerName = computed(() => this.settings.name1().trim());

  /** Against the Computer, a nameless player 1 is simply "you". */
  protected readonly addressesYou = computed(
    () => !this.firstPlayerName() && this.settings.opponent() === 'computer',
  );

  /** Both players as the rail lists them: a typed name, else a translation key. */
  protected readonly players = computed(() => {
    const vsComputer = this.settings.opponent() === 'computer';
    return [
      {
        name: this.firstPlayerName(),
        key: vsComputer ? 'newGame.you' : 'newGame.player1',
        chalk: this.settings.chalk1(),
      },
      vsComputer
        ? { name: '', key: 'newGame.computer', chalk: null }
        : {
            name: this.settings.name2().trim(),
            key: 'newGame.player2',
            chalk: this.settings.chalk2(),
          },
    ];
  });
}
