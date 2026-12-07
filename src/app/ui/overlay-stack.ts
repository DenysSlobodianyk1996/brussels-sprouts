import {
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  Injectable,
  OnDestroy,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

/** Every overlay the app can show. Overlays are not pages: they sit above whatever page is open. */
export type OverlayId = 'language';

interface OpenOverlay {
  readonly id: OverlayId;
  /** The control that opened it: taps on it are not outside taps, and focus returns to it. */
  readonly opener: HTMLElement | null;
}

/**
 * Owns which overlays are open, in the order they were opened. The last one is the top overlay:
 * the one Escape, an outside tap or Android back closes.
 */
@Injectable({ providedIn: 'root' })
export class OverlayStack {
  private readonly open_ = signal<readonly OpenOverlay[]>([]);
  private readonly elements = new Map<OverlayId, HTMLElement>();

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
    this.open_.update((open) => open.filter((overlay) => overlay.id !== id));
  }

  /** Closes the top overlay. Returns false when none is open, so the caller can do something else. */
  closeTop(): boolean {
    const top = this.top();
    if (top) {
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
    }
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

/** Marks an overlay's root element, so the stack knows what counts as inside it. */
@Directive({ selector: '[appOverlay]' })
export class Overlay implements OnInit, OnDestroy {
  readonly appOverlay = input.required<OverlayId>();

  private readonly stack = inject(OverlayStack);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  ngOnInit(): void {
    this.stack.attach(this.appOverlay(), this.element);
  }

  ngOnDestroy(): void {
    this.stack.detach(this.appOverlay(), this.element);
  }
}
