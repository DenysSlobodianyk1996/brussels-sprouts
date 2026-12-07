import { Injectable, computed, signal } from '@angular/core';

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
}
