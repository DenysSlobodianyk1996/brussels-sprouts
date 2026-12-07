import { DestroyRef, Signal, inject, signal } from '@angular/core';

/**
 * Whether a CSS media query matches, as a signal that follows the screen (resize, rotation).
 * Call it in an injection context. Without `matchMedia` it never matches.
 */
export function mediaQuery(query: string): Signal<boolean> {
  const list = globalThis.matchMedia?.(query);
  const matches = signal(list?.matches ?? false);
  if (list) {
    const onChange = (event: MediaQueryListEvent) => matches.set(event.matches);
    list.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => list.removeEventListener('change', onChange));
  }
  return matches.asReadonly();
}
