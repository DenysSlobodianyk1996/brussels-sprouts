import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  BOARD_SIZE,
  Board,
  DOT_RADIUS,
  Move,
  Point,
  Refusal,
  SNAP_RADIUS,
  dotNear,
  refusal,
  starts,
  targets,
} from '../engine/sprouts';

/** The chalk each player draws in: a chalk name, or `dim` for the Computer (`--chalk-dim`). */
export type PlayerChalks = readonly [string, string];

/** A curve being drawn: the Dot it starts on and the pointer's path so far, in board units. */
interface Drawing {
  readonly from: number;
  readonly path: readonly Point[];
}

/**
 * The Sprouts board on the Game screen (design screens 6–8): Dots, Curves in their player's chalk
 * and, for the player to move, one drag per Move. Pointer positions become board units, so the
 * board survives resizing and rotation. A legal curve is emitted as a Move; an illegal one turns
 * red, its reason shows in the status line, and on release it is thrown away.
 */
@Component({
  selector: 'app-sprouts-board',
  imports: [TranslatePipe],
  template: `
    <svg
      #svg
      class="block size-full touch-none select-none"
      [attr.viewBox]="'0 0 ' + size + ' ' + size"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      (pointerdown)="press($event)"
      (pointermove)="drag($event)"
      (pointerup)="lift($event)"
      (pointercancel)="cancel()"
    >
      @for (curve of curves(); track $index) {
        <polyline
          class="draw-in"
          [attr.data-curve]="curve.chalk"
          [attr.points]="curve.points"
          [attr.stroke]="'var(--chalk-' + curve.chalk + ')'"
          pathLength="1"
          fill="none"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        />
      }
      @if (preview(); as line) {
        <polyline
          [attr.data-preview]="line.chalk"
          [attr.points]="line.points"
          [attr.stroke]="
            'var(--' + (line.chalk === 'error' ? 'error' : 'chalk-' + line.chalk) + ')'
          "
          fill="none"
          stroke-width="3"
          stroke-dasharray="6 6"
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        />
      }
      @for (dot of board().dots; track $index) {
        @if (ringed().has($index)) {
          <circle
            data-ringed
            [attr.cx]="dot.x"
            [attr.cy]="dot.y"
            [attr.r]="dotRadius * 2.4"
            fill="none"
            stroke="var(--hint)"
            stroke-width="2"
            vector-effect="non-scaling-stroke"
          />
        }
        <circle
          data-mark
          [attr.cx]="dot.x"
          [attr.cy]="dot.y"
          [attr.r]="dotRadius"
          fill="var(--chalk)"
        />
      }
    </svg>
    <p
      role="status"
      class="pointer-events-none absolute inset-x-4 top-[calc(max(var(--space-3),env(safe-area-inset-top))+56px)] text-center text-body"
      [class.text-error]="message().error"
      [class.text-muted]="!message().error"
    >
      @if (message().key; as key) {
        {{ key | translate: message().params }}
      }
    </p>
  `,
  styles: `
    .draw-in {
      stroke-dasharray: 1;
      animation: draw-in 480ms cubic-bezier(0.3, 0, 0.1, 1);
    }
    @keyframes draw-in {
      from {
        stroke-dashoffset: 1;
      }
      to {
        stroke-dashoffset: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .draw-in {
        animation: none;
      }
    }
  `,
  host: {
    class: 'relative block bg-board',
    role: 'img',
    '[attr.aria-label]': 'label()',
  },
})
export class SproutsBoard {
  readonly board = input.required<Board>();
  /** Chalk of player 1 and player 2, indexed like the board's players. */
  readonly chalks = input.required<PlayerChalks>();
  readonly label = input.required<string>();
  /** True while the player to move can't draw (the Computer's turn). */
  readonly locked = input(false);
  /** What the status line says when nothing is being drawn (e.g. the coin toss), as a translation. */
  readonly note = input<{ key: string; params?: Record<string, string> } | null>(null);

  /** A legal Move the player drew. */
  readonly move = output<Move>();

  protected readonly size = BOARD_SIZE;
  protected readonly dotRadius = DOT_RADIUS;

  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  private readonly drawing = signal<Drawing | null>(null);
  /** Why the last curve was thrown away, shown until the next one starts. */
  private readonly thrownAway = signal<Refusal | 'offTarget' | null>(null);

  protected readonly curves = computed(() =>
    this.board().curves.map((curve) => ({
      chalk: this.chalks()[curve.player],
      points: toPoints(curve.points),
    })),
  );

  /** The Move being drawn, ending on the Dot under the finger if any. */
  private readonly pending = computed<Move | null>(() => {
    const drawing = this.drawing();
    if (!drawing) {
      return null;
    }
    const to = dotNear(this.board(), drawing.path[drawing.path.length - 1]);
    return { from: drawing.from, to, path: drawing.path };
  });

  private readonly pendingRefusal = computed(() => {
    const move = this.pending();
    return move ? refusal(this.board(), move) : null;
  });

  protected readonly preview = computed(() => {
    const drawing = this.drawing();
    if (!drawing) {
      return null;
    }
    const start = this.board().dots[drawing.from];
    return {
      chalk: this.pendingRefusal() ? 'error' : this.chalks()[this.board().turn],
      points: toPoints([[start.x, start.y], ...drawing.path]),
    };
  });

  /** Ringed Dots: where a Move may start, or while drawing, where it may end. */
  protected readonly ringed = computed(() => {
    const drawing = this.drawing();
    if (drawing) {
      return new Set(targets(this.board(), drawing.from));
    }
    return new Set(this.locked() ? [] : starts(this.board()));
  });

  protected readonly message = computed(() => {
    const reason = this.drawing() ? this.pendingRefusal() : this.thrownAway();
    if (reason && reason !== 'offTarget') {
      return { key: `game.refusal.${reason}`, error: true };
    }
    if (this.drawing() || reason === 'offTarget') {
      return { key: 'game.hint', error: false };
    }
    const note = this.note();
    return { key: note?.key ?? '', params: note?.params, error: false };
  });

  protected press(event: PointerEvent): void {
    if (this.locked()) {
      return;
    }
    const point = this.toBoard(event);
    const from = dotNear(this.board(), point);
    if (from === null || !starts(this.board()).includes(from)) {
      return;
    }
    try {
      this.svg().nativeElement.setPointerCapture?.(event.pointerId);
    } catch {
      // No such pointer (e.g. a synthetic event): the drag still works inside the board.
    }
    this.thrownAway.set(null);
    this.drawing.set({ from, path: [point] });
  }

  protected drag(event: PointerEvent): void {
    const drawing = this.drawing();
    if (drawing) {
      this.drawing.set({ ...drawing, path: [...drawing.path, this.toBoard(event)] });
    }
  }

  protected lift(event: PointerEvent): void {
    this.drag(event);
    const move = this.pending();
    const reason = this.pendingRefusal();
    this.drawing.set(null);
    if (move && move.to === move.from && this.neverLeft(move)) {
      return; // a tap on a Dot, not a curve
    }
    if (!move || move.to === null) {
      this.thrownAway.set('offTarget');
    } else if (reason) {
      this.thrownAway.set(reason);
    } else {
      this.move.emit(move);
    }
  }

  protected cancel(): void {
    this.drawing.set(null);
  }

  private neverLeft(move: Move): boolean {
    const dot = this.board().dots[move.from];
    return move.path.every(([x, y]) => Math.hypot(x - dot.x, y - dot.y) <= SNAP_RADIUS);
  }

  /** A pointer position in board units: the square board sits centred in the svg ("meet"). */
  private toBoard(event: PointerEvent): Point {
    const rect = this.svg().nativeElement.getBoundingClientRect();
    const scale = Math.min(rect.width, rect.height) / BOARD_SIZE || 1;
    const x = (event.clientX - rect.left - (rect.width - BOARD_SIZE * scale) / 2) / scale;
    const y = (event.clientY - rect.top - (rect.height - BOARD_SIZE * scale) / 2) / scale;
    return [clamp(x), clamp(y)];
  }
}

function clamp(value: number): number {
  return Math.round(Math.min(BOARD_SIZE, Math.max(0, value)) * 100) / 100;
}

function toPoints(points: readonly Point[]): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}
