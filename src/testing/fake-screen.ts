import type { Viewport } from './app-driver';

type Listener = (event: MediaQueryListEvent) => void;

/**
 * A screen of a given size for jsdom, which has no layout: `matchMedia` answers width, height
 * and orientation queries for it and tells listeners when it is resized. Anything else
 * (e.g. reduced motion) does not match. Removed when the test finishes.
 */
export class FakeScreen {
  private static viewport: Viewport = { width: 0, height: 0 };
  private static readonly lists = new Set<FakeMediaQueryList>();

  static install(viewport: Viewport): void {
    FakeScreen.viewport = viewport;
    vi.stubGlobal('matchMedia', (query: string) => {
      const list = new FakeMediaQueryList(query);
      FakeScreen.lists.add(list);
      return list;
    });
    onTestFinished(() => {
      FakeScreen.lists.clear();
      FakeScreen.viewport = { width: 0, height: 0 };
      vi.unstubAllGlobals();
    });
  }

  /** The screen size, or null when no FakeScreen is installed. */
  static get size(): Viewport | null {
    return FakeScreen.viewport.width > 0 ? FakeScreen.viewport : null;
  }

  static resize(viewport: Viewport): void {
    FakeScreen.viewport = viewport;
    for (const list of FakeScreen.lists) {
      list.update();
    }
  }

  /** Whether a media query list (`a and b, c`) matches the current screen. */
  static matches(query: string): boolean {
    return query.split(',').some((part) =>
      part
        .split(/\band\b/)
        .map((feature) => feature.trim())
        .filter((feature) => feature && feature !== 'screen' && feature !== 'all')
        .every((feature) => FakeScreen.matchesFeature(feature)),
    );
  }

  private static matchesFeature(feature: string): boolean {
    const { width, height } = FakeScreen.viewport;
    const match = /^\(\s*([a-z-]+)\s*:\s*([^)]+?)\s*\)$/.exec(feature);
    if (!match) {
      return false;
    }
    const [, name, value] = match;
    const px = parseFloat(value);
    switch (name) {
      case 'min-width':
        return width >= px;
      case 'max-width':
        return width <= px;
      case 'min-height':
        return height >= px;
      case 'max-height':
        return height <= px;
      case 'orientation':
        return value === (width > height ? 'landscape' : 'portrait');
      default:
        return false;
    }
  }
}

class FakeMediaQueryList {
  matches: boolean;
  private readonly listeners = new Set<Listener>();

  constructor(readonly media: string) {
    this.matches = FakeScreen.matches(media);
  }

  addEventListener(_type: 'change', listener: Listener): void {
    this.listeners.add(listener);
  }

  removeEventListener(_type: 'change', listener: Listener): void {
    this.listeners.delete(listener);
  }

  update(): void {
    const matches = FakeScreen.matches(this.media);
    if (matches === this.matches) {
      return;
    }
    this.matches = matches;
    for (const listener of this.listeners) {
      listener({ matches, media: this.media } as MediaQueryListEvent);
    }
  }
}
