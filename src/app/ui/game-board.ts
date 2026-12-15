import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { BrusselsBoard } from '../engine/brussels';
import { BOARD_SIZE, Move, Point, Position, Refusal, Rules, SNAP_RADIUS } from '../engine/rules';
import { Board, DOT_RADIUS } from '../engine/sprouts';

/** The chalk each player draws in: a chalk name, or `dim` for the Computer (`--chalk-dim`). */
export type PlayerChalks = readonly [string, string];

/** A curve being drawn: the end it starts on and the pointer's path so far, in board units. */
interface Drawing {
  readonly from: number;
  readonly path: readonly Point[];
}

/**
 * The board on the Game screen (design screens 6–8): Dots (Sprouts) or Crosses (Brussels Sprouts),
 * Curves in their player's chalk and, for the player to move, one drag per Move from end to end.
 * Pointer positions become board units, so the board survives resizing and rotation. A legal curve
 * is emitted as a Move; an illegal one turns red, its reason shows in the status line, and on
 * release it is thrown away.
 */
@Component({
  selector: 'app-game-board',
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
      @for (end of ringed(); track end) {
        @let at = endAt(end);
        <circle
          data-ringed
          [attr.cx]="at[0]"
          [attr.cy]="at[1]"
          [attr.r]="ringRadius()"
          fill="none"
          stroke="var(--hint)"
          stroke-width="2"
          vector-effect="non-scaling-stroke"
        />
      }
      @for (dot of dots(); track $index) {
        <circle
          data-mark
          [attr.cx]="dot.x"
          [attr.cy]="dot.y"
          [attr.r]="dotRadius"
          fill="var(--chalk)"
        />
      }
      @for (cross of crosses(); track $index) {
        <g data-mark stroke="var(--chalk)" stroke-width="3" stroke-linecap="round">
          @for (tip of cross.arms; track $index) {
            <line
              [attr.x1]="cross.x"
              [attr.y1]="cross.y"
              [attr.x2]="tip[0]"
              [attr.y2]="tip[1]"
              vector-effect="non-scaling-stroke"
            />
          }
        </g>
      }
    </svg>
    <p
      role="status"
      class="pointer-events-none absolute inset-x-4 top-[calc(max(var(--space-3),env(safe-area-inset-top))+var(--bar-height)+var(--space-3))] text-center text-body"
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
      animation: draw-in var(--motion-draw) var(--ease-chalk);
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
export class GameBoard {
  /** The engine of the Game being played. */
  readonly rules = input.required<Rules>();
  readonly board = input.required<Position>();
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

  /** Sprouts: the Dots. */
  protected readonly dots = computed(() => (this.board() as Partial<Board>).dots ?? []);

  /** Brussels Sprouts: the Crosses. */
  protected readonly crosses = computed(
    () => (this.board() as Partial<BrusselsBoard>).crosses ?? [],
  );

  /** A ring round a Dot, or round the tip of a free Arm. */
  protected readonly ringRadius = computed(() => (this.dots().length ? DOT_RADIUS * 2.4 : 1.8));

  protected endAt(end: number): Point {
    return this.rules().endAt(this.board(), end);
  }

  protected readonly curves = computed(() =>
    this.board().curves.map((curve) => ({
      chalk: this.chalks()[curve.player],
      points: toPoints(curve.points),
    })),
  );

  /** The Move being drawn, ending on the end under the finger if any. */
  private readonly pending = computed<Move | null>(() => {
    const drawing = this.drawing();
    if (!drawing) {
      return null;
    }
    const to = this.rules().endNear(
      this.board(),
      drawing.path[drawing.path.length - 1],
      drawing.from,
    );
    return { from: drawing.from, to, path: drawing.path };
  });

  private readonly pendingRefusal = computed(() => {
    const move = this.pending();
    return move ? this.rules().refusal(this.board(), move) : null;
  });

  protected readonly preview = computed(() => {
    const drawing = this.drawing();
    if (!drawing) {
      return null;
    }
    return {
      chalk: this.pendingRefusal() ? 'error' : this.chalks()[this.board().turn],
      points: toPoints([this.endAt(drawing.from), ...drawing.path]),
    };
  });

  /** Ringed ends: where a Move may start, or while drawing, where it may end. */
  protected readonly ringed = computed(() => {
    const drawing = this.drawing();
    if (drawing) {
      return this.rules().targets(this.board(), drawing.from);
    }
    return this.locked() ? [] : this.rules().starts(this.board());
  });

  protected readonly message = computed(() => {
    const reason = this.drawing() ? this.pendingRefusal() : this.thrownAway();
    if (reason && reason !== 'offTarget') {
      return { key: `game.refusal.${reason}`, error: true };
    }
    if (this.drawing() || reason === 'offTarget') {
      return { key: this.dots().length ? 'game.hint' : 'game.hintFreeEnd', error: false };
    }
    const note = this.note();
    return { key: note?.key ?? '', params: note?.params, error: false };
  });

  protected press(event: PointerEvent): void {
    if (this.locked()) {
      return;
    }
    const point = this.toBoard(event);
    const from = this.rules().endNear(this.board(), point, null);
    if (from === null || !this.rules().starts(this.board()).includes(from)) {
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
    // A tap on an end, not a curve. (In Brussels Sprouts the nearest other end is a neighbouring
    // Arm's, so any gesture that stays by its start is one.)
    if (move && (move.to === move.from || this.crosses().length) && this.neverLeft(move)) {
      return;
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
    const [x0, y0] = this.endAt(move.from);
    return move.path.every(([x, y]) => Math.hypot(x - x0, y - y0) <= SNAP_RADIUS);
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
