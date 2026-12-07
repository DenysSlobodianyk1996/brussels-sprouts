import {
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  Injectable,
  Injector,
  OnDestroy,
  OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

/** Every overlay the app can show. Overlays are not pages: they sit above whatever page is open. */
export type OverlayId = 'language' | 'info' | 'menu' | 'leave';

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), ' +
  'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface OpenOverlay {
  readonly id: OverlayId;
  /** The control that opened it: taps on it are not outside taps, and focus returns to it. */
  readonly opener: HTMLElement | null;
}

/**
 * Owns which overlays are open, in the order they were opened. The last one is the top overlay:
 * the one Escape, an outside tap or Android back closes. Focus moves into an overlay when it
 * opens, Tab cycles inside the top overlay, and closing returns focus to the opener.
 */
@Injectable({ providedIn: 'root' })
export class OverlayStack {
  private readonly open_ = signal<readonly OpenOverlay[]>([]);
  private readonly elements = new Map<OverlayId, HTMLElement>();
  private readonly backSteps = new Map<OverlayId, () => boolean>();

  readonly top = computed(() => this.open_().at(-1)?.id ?? null);

  constructor() {
    const document = inject(DOCUMENT);
    const onKeydown = (event: KeyboardEvent) => this.onKeydown(event);
    const onPointerdown = (event: Event) => this.onPointerdown(event);
    document.addEventListener('keydown', onKeydown);
    document.addEventListener('pointerdown', onPointerdown, true);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('keydown', onKeydown);
      document.removeEventListener('pointerdown', onPointerdown, true);
    });
  }

  isOpen(id: OverlayId): boolean {
    return this.open_().some((open) => open.id === id);
  }

  /** The control that opened an overlay, e.g. to place a dropdown next to it. */
  openerOf(id: OverlayId): HTMLElement | null {
    return this.open_().find((open) => open.id === id)?.opener ?? null;
  }

  /**
   * Lets an overlay with inner levels (the game menu's language list) handle Escape and Android
   * back itself: `step` returns true when it went back a level, false to let the overlay close.
   * Returns the unregister function.
   */
  onBack(id: OverlayId, step: () => boolean): () => void {
    this.backSteps.set(id, step);
    return () => {
      if (this.backSteps.get(id) === step) {
        this.backSteps.delete(id);
      }
    };
  }

  /** Opens an overlay on top. `opener` is the control that asked for it. */
  open(id: OverlayId, opener: HTMLElement | null = null): void {
    if (!this.isOpen(id)) {
      this.open_.update((open) => [...open, { id, opener }]);
    }
  }

  /** For the control that opens an overlay: opens it, or closes it when already open. */
  toggle(id: OverlayId, opener: HTMLElement | null = null): void {
    if (this.isOpen(id)) {
      this.close(id);
    } else {
      this.open(id, opener);
    }
  }

  close(id: OverlayId): void {
    const closing = this.open_().find((overlay) => overlay.id === id);
    if (!closing) {
      return;
    }
    this.open_.update((open) => open.filter((overlay) => overlay !== closing));
    if (closing.opener?.isConnected) {
      closing.opener.focus();
    }
  }

  /**
   * Swaps an open overlay for another one (e.g. a menu item opening the language menu): `next`
   * takes its place and its opener, so closing `next` returns focus to the original control.
   */
  replace(id: OverlayId, next: OverlayId): void {
    const replaced = this.open_().find((overlay) => overlay.id === id);
    this.open_.update((open) => [
      ...open.filter((overlay) => overlay !== replaced && overlay.id !== next),
      { id: next, opener: replaced?.opener ?? null },
    ]);
  }

  /**
   * Goes back one step: the top overlay's inner level (see `onBack`), else closes the top overlay.
   * Returns false when none is open, so the caller can do something else.
   */
  closeTop(): boolean {
    const top = this.top();
    if (top && !this.backSteps.get(top)?.()) {
      this.close(top);
    }
    return top !== null;
  }

  /** Called by `[appOverlay]` while the overlay is on screen. */
  attach(id: OverlayId, element: HTMLElement): void {
    this.elements.set(id, element);
  }

  detach(id: OverlayId, element: HTMLElement): void {
    if (this.elements.get(id) === element) {
      this.elements.delete(id);
    }
  }

  private onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.closeTop()) {
      event.preventDefault();
    } else if (event.key === 'Tab') {
      this.moveFocus(event, event.shiftKey ? -1 : 1);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (this.topElement()?.getAttribute('role') === 'menu') {
        this.moveFocus(event, event.key === 'ArrowUp' ? -1 : 1);
      }
    }
  }

  private topElement(): HTMLElement | undefined {
    const top = this.top();
    return top ? this.elements.get(top) : undefined;
  }

  /** Moves focus to the next (step 1) or previous (step -1) control of the top overlay, wrapping. */
  private moveFocus(event: KeyboardEvent, step: 1 | -1): void {
    const element = this.topElement();
    if (!element) {
      return;
    }
    event.preventDefault();
    const controls = [...element.querySelectorAll<HTMLElement>(FOCUSABLE)];
    if (controls.length === 0) {
      return;
    }
    const current = controls.indexOf(element.ownerDocument.activeElement as HTMLElement);
    const next =
      current === -1
        ? step === 1
          ? 0
          : controls.length - 1
        : (current + step + controls.length) % controls.length;
    controls[next].focus();
  }

  private onPointerdown(event: Event): void {
    const top = this.open_().at(-1);
    const target = event.target as Node | null;
    if (!top || !target) {
      return;
    }
    const inside = this.elements.get(top.id)?.contains(target) || top.opener?.contains(target);
    if (!inside) {
      this.close(top.id);
    }
  }
}

/**
 * Marks an overlay's root element, so the stack knows what counts as inside it. When it appears,
 * focus moves to its checked choice (`aria-checked`), else its first control.
 */
@Directive({ selector: '[appOverlay]' })
export class Overlay implements OnInit, OnDestroy {
  readonly appOverlay = input.required<OverlayId>();

  private readonly stack = inject(OverlayStack);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  ngOnInit(): void {
    this.stack.attach(this.appOverlay(), this.element);
    afterNextRender(
      () => {
        const first =
          this.element.querySelector<HTMLElement>('[aria-checked="true"]') ??
          this.element.querySelector<HTMLElement>(FOCUSABLE);
        first?.focus();
      },
      { injector: this.injector },
    );
  }

  ngOnDestroy(): void {
    this.stack.detach(this.appOverlay(), this.element);
  }
}
