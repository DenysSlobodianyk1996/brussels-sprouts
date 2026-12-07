import { DOCUMENT, DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

/** Every overlay the app can show. Overlays are not pages: they sit above whatever page is open. */
export type OverlayId = 'language';

/**
 * Owns which overlays are open, in the order they were opened. The last one is the top overlay:
 * the one Escape, an outside tap or Android back closes.
 */
@Injectable({ providedIn: 'root' })
export class OverlayStack {
  private readonly open_ = signal<readonly OverlayId[]>([]);

  readonly top = computed(() => this.open_().at(-1) ?? null);

  constructor() {
    const document = inject(DOCUMENT);
    const onKeydown = (event: KeyboardEvent) => this.onKeydown(event);
    document.addEventListener('keydown', onKeydown);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('keydown', onKeydown));
  }

  isOpen(id: OverlayId): boolean {
    return this.open_().includes(id);
  }

  open(id: OverlayId): void {
    if (!this.isOpen(id)) {
      this.open_.update((ids) => [...ids, id]);
    }
  }

  close(id: OverlayId): void {
    this.open_.update((ids) => ids.filter((open) => open !== id));
  }

  /** Closes the top overlay. Returns false when none is open, so the caller can do something else. */
  closeTop(): boolean {
    const top = this.top();
    if (top) {
      this.close(top);
    }
    return top !== null;
  }

  private onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.closeTop()) {
      event.preventDefault();
    }
  }
}
