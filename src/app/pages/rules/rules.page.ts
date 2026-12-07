import { Location } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs';

import { GAMES, Game, NewGameSettings } from '../../settings/new-game-settings';
import { GameTabs } from '../../ui/game-tabs';
import { Icon } from '../../ui/icon';

/** Sections of each Game's full rules, in order (docs/brussels-sprouts/rules.md). */
const SECTIONS: Record<Game, readonly string[]> = {
  sprouts: ['setup', 'move', 'mark', 'end', 'length'],
  brussels: ['setup', 'move', 'mark', 'end', 'trick'],
};

/** Brussels Sprouts: every game lasts 5n − 2 moves, so n alone decides the winner (rule B4). */
const TRICK_TABLE = [1, 2, 3, 4, 5].map((n) => ({
  n,
  moves: 5 * n - 2,
  winner: n % 2 === 1 ? 'first' : 'second',
}));

/** The full rules of one Game, chosen with tabs (`/rules?game=brussels`); the selected Game by default. */
@Component({
  selector: 'app-rules-page',
  imports: [Icon, GameTabs, TranslatePipe],
  template: `
    <main
      class="safe-area mx-auto flex min-h-dvh max-w-xl flex-col gap-3 pb-[max(var(--space-6),env(safe-area-inset-bottom))]"
    >
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="btn-round"
          [attr.aria-label]="'rules.back' | translate"
          (click)="back()"
        >
          <app-icon name="back" />
        </button>
        <h1 class="font-hand text-h2 leading-none font-bold">{{ 'rules.title' | translate }}</h1>
      </div>
      <app-game-tabs
        idPrefix="rules-tab"
        panelId="rules-tabpanel"
        [game]="game()"
        (gameChange)="choose($event)"
      />
      <div
        id="rules-tabpanel"
        role="tabpanel"
        [attr.aria-labelledby]="'rules-tab-' + game()"
        class="flex flex-col gap-3"
      >
        @for (section of sections(); track section) {
          <section>
            <h2 class="font-hand text-h3 leading-tight font-bold">
              {{ 'rules.' + game() + '.' + section + 'Title' | translate }}
            </h2>
            <p class="text-body leading-normal text-chalk-dim">
              {{ 'rules.' + game() + '.' + section | translate }}
            </p>
          </section>
        }
        @if (game() === 'brussels') {
          <table class="w-full border-collapse text-left text-body text-chalk-dim">
            <caption class="pb-1 text-left text-meta text-muted">
              {{
                'rules.brussels.table' | translate
              }}
            </caption>
            <thead>
              <tr class="border-b border-line text-chalk">
                <th scope="col" class="py-1.5 pr-2 font-medium">
                  {{ 'rules.brussels.crosses' | translate }}
                </th>
                <th scope="col" class="py-1.5 pr-2 font-medium">
                  {{ 'rules.brussels.moves' | translate }}
                </th>
                <th scope="col" class="py-1.5 font-medium">
                  {{ 'rules.brussels.winner' | translate }}
                </th>
              </tr>
            </thead>
            <tbody>
              @for (row of trickTable; track row.n) {
                <tr class="border-b border-line">
                  <td class="py-1.5 pr-2">{{ row.n }}</td>
                  <td class="py-1.5 pr-2">{{ row.moves }}</td>
                  <td class="py-1.5">{{ 'rules.brussels.' + row.winner | translate }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </main>
  `,
})
export class RulesPage {
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  private readonly selected = inject(NewGameSettings).game;
  private readonly fromAddress = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.get('game'))),
    { requireSync: true },
  );

  /** The Game named in the address (`?game=`), else the one selected for New game. */
  protected readonly game = computed(() => {
    const game = this.fromAddress();
    return GAMES.find((each) => each === game) ?? this.selected();
  });
  protected readonly sections = computed(() => SECTIONS[this.game()]);
  protected readonly trickTable = TRICK_TABLE;

  /** Whether the player came here from another page of the app (else Back goes to Welcome). */
  private readonly cameFromApp = !!(
    this.router.currentNavigation() ?? this.router.lastSuccessfulNavigation()
  )?.previousNavigation;

  protected choose(game: Game): void {
    void this.router.navigate([], { queryParams: { game }, replaceUrl: true });
  }

  protected back(): void {
    if (this.cameFromApp) {
      this.location.back();
    } else {
      void this.router.navigateByUrl('/');
    }
  }
}
