import { Component, computed, input } from '@angular/core';

import { BoardSnapshot } from '../engine/board-snapshot';
import { Game } from '../settings/new-game-settings';

/** The chalk each player drew in: a chalk name, or `dim` for the Computer (`--chalk-dim`). */
export type CurveChalks = readonly [string, string];

/**
 * A stored board drawn as a still image: its Dots or Crosses in chalk and every Curve in the colour
 * of the player who drew it. Drawn from the engine's serialisable `BoardSnapshot`.
 */
@Component({
  selector: 'app-final-board',
  template: `
    <svg
      class="block h-44 w-full"
      [attr.viewBox]="'0 0 ' + board().width + ' ' + board().height"
      aria-hidden="true"
    >
      @for (curve of curves(); track $index) {
        <polyline
          [attr.data-curve]="curve.chalk"
          [attr.points]="curve.points"
          [attr.stroke]="'var(--chalk-' + curve.chalk + ')'"
          fill="none"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        />
      }
      @for (mark of board().marks; track $index) {
        @if (game() === 'sprouts') {
          <circle
            data-mark
            [attr.cx]="mark.x"
            [attr.cy]="mark.y"
            [attr.r]="size()"
            fill="var(--chalk)"
          />
        } @else {
          <g
            data-mark
            [attr.transform]="'rotate(' + (mark.angle ?? 0) + ' ' + mark.x + ' ' + mark.y + ')'"
            stroke="var(--chalk)"
            stroke-width="2.5"
            stroke-linecap="round"
          >
            <line
              [attr.x1]="mark.x - size() * 2"
              [attr.y1]="mark.y"
              [attr.x2]="mark.x + size() * 2"
              [attr.y2]="mark.y"
              vector-effect="non-scaling-stroke"
            />
            <line
              [attr.x1]="mark.x"
              [attr.y1]="mark.y - size() * 2"
              [attr.x2]="mark.x"
              [attr.y2]="mark.y + size() * 2"
              vector-effect="non-scaling-stroke"
            />
          </g>
        }
      }
    </svg>
  `,
  host: {
    class: 'block rounded-card bg-ground p-2',
    role: 'img',
    '[attr.aria-label]': 'label()',
  },
})
export class FinalBoard {
  readonly board = input.required<BoardSnapshot>();
  readonly game = input.required<Game>();
  /** Chalk of player 1 and player 2, indexed like the curves' `player`. */
  readonly chalks = input.required<CurveChalks>();
  readonly label = input.required<string>();

  /** A Dot's radius, and half a Cross arm, in board units. */
  protected readonly size = computed(
    () => Math.min(this.board().width, this.board().height) * 0.03,
  );

  protected readonly curves = computed(() =>
    this.board().curves.map((curve) => ({
      chalk: this.chalks()[curve.player],
      points: curve.points.map(([x, y]) => `${x},${y}`).join(' '),
    })),
  );
}
