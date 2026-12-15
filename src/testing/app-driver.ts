import { Location } from '@angular/common';
import { Provider } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { App } from '../app/app';
import { appConfig } from '../app/app.config';
import { COMPUTER, inlineComputer } from '../app/computer/computer';
import { seededRandom } from '../app/engine/computer';
import { BOARD_SIZE, Point } from '../app/engine/sprouts';
import { COIN_TOSS } from '../app/game-in-progress/board-game';
import { PlatformAdapter } from '../app/platform/platform-adapter';
import { FakePlatform } from './fake-platform';
import { FakeScreen } from './fake-screen';

export interface BootOptions {
  /** The path the player opens, e.g. `/` or `/game`. */
  url?: string;
  /** Extra providers that override the real ones (e.g. a fake platform adapter). */
  providers?: Provider[];
  /** The screen size, in CSS pixels; media queries answer for it. Omit for a jsdom page with no media queries. */
  viewport?: Viewport;
  /** Who wins the coin toss when a game starts: 0 = player 1 (the default here), 1 = player 2. */
  firstPlayer?: 0 | 1;
}

/** The screen size a board is laid out in when the boot gives no `viewport`. */
const DEFAULT_SCREEN: Viewport = { width: 390, height: 844 };

export interface Viewport {
  width: number;
  height: number;
}

/**
 * Drives the whole app the way a player does: boots the real app (router,
 * translations, localStorage) in jsdom and acts on what is on screen.
 * Find things by their visible text or accessible name, never by CSS class.
 */
export class AppDriver {
  private constructor(private readonly fixture: ComponentFixture<App>) {}

  static async boot(options: BootOptions = {}): Promise<AppDriver> {
    if (options.viewport) {
      FakeScreen.install(options.viewport);
    }
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: COIN_TOSS, useValue: () => options.firstPlayer ?? 0 },
        // jsdom has no Web Worker: the Computer thinks in line, with a seeded random source.
        { provide: COMPUTER, useValue: inlineComputer(seededRandom(1)) },
        ...(options.providers ?? []),
      ],
    });
    const fixture = TestBed.createComponent(App);
    const driver = new AppDriver(fixture);
    const router = TestBed.inject(Router);
    // As app bootstrap does: follow history moves (Back), so `Location.back()` changes the page.
    router.setUpLocationChangeListener();
    // The first navigation replaces the browser's entry, as Router.initialNavigation() does.
    await router.navigateByUrl(options.url ?? '/', { replaceUrl: true });
    await driver.settle();
    return driver;
  }

  /**
   * Closes the app and opens it again at the same path, as a browser reload does: everything in
   * memory is gone, localStorage stays. Pass the same `providers` the first boot had, if any.
   */
  async reload(options: Omit<BootOptions, 'url'> = {}): Promise<AppDriver> {
    return this.visit(this.path, options);
  }

  /** Types an address into the browser: the app opens afresh at `url`, localStorage stays. */
  async visit(url: string, options: Omit<BootOptions, 'url'> = {}): Promise<AppDriver> {
    this.fixture.destroy();
    TestBed.resetTestingModule();
    return AppDriver.boot({ ...options, url });
  }

  /** The screen changes size, as when a tablet turns or a window is resized. Needs a `viewport` at boot. */
  async resize(viewport: Viewport): Promise<void> {
    FakeScreen.resize(viewport);
    await this.settle();
  }

  /** The current path, e.g. `/new`. */
  get path(): string {
    return TestBed.inject(Location).path() || '/';
  }

  /** The page's language attribute (`<html lang>`), which assistive tech reads. */
  get documentLanguage(): string {
    return document.documentElement.lang;
  }

  /** The browser tab title. */
  get documentTitle(): string {
    return document.title;
  }

  /** Accessible name of the focused element, or '' when nothing in the app has focus. */
  get focused(): string {
    const active = document.activeElement;
    return active && active !== document.body ? this.accessibleName(active) : '';
  }

  /** Text of the page's main heading. */
  get heading(): string {
    return this.text(this.root.querySelector('h1'));
  }

  /** Whether a button or link with this accessible name is on screen. */
  hasControl(name: string): boolean {
    return this.findControl(name) !== null;
  }

  /** Whether an element with this ARIA role and accessible name is on screen. */
  hasRole(role: string, name: string): boolean {
    return [...this.root.querySelectorAll(`[role="${role}"]`)].some(
      (el) => this.accessibleName(el) === name,
    );
  }

  /** Accessible names of the controls inside the element with this ARIA role and name, in order. */
  controlsIn(role: string, name: string): string[] {
    const container = [...this.root.querySelectorAll(`[role="${role}"]`)].find(
      (el) => this.accessibleName(el) === name,
    );
    if (!container) {
      return [];
    }
    return [...container.querySelectorAll('button, a, [role^="menuitem"]')].map((el) =>
      this.accessibleName(el),
    );
  }

  /** Text of each item in the list with this accessible name, in order; [] when there is no such list. */
  itemsIn(list: string): string[] {
    return this.listItems(list).map((item) => this.text(item));
  }

  /** Opens (or closes) the item at `index` in the list with this accessible name, e.g. a History entry. */
  async openItem(list: string, index: number): Promise<void> {
    const control = this.listItems(list)[index]?.querySelector<HTMLElement>('button, a');
    if (!control) {
      throw new Error(`No item ${index} to open in list "${list}" on ${this.path}`);
    }
    await this.tapElement(control);
  }

  /**
   * What a drawn board image with this name shows: how many marks (dots or crosses), and the chalk of
   * each curve in drawing order (`dim` for the Computer). Null when there is no such image.
   */
  drawing(name: string): { marks: number; curves: string[] } | null {
    const image = this.findImage(name);
    if (!image) {
      return null;
    }
    return {
      marks: image.querySelectorAll('[data-mark]').length,
      curves: [...image.querySelectorAll<SVGElement>('[data-curve]')].map(
        (curve) => curve.dataset['curve'] ?? '',
      ),
    };
  }

  /** How many marks the board with this name rings: where a Move may start, or end while drawing. */
  ringed(name: string): number {
    return this.findImage(name)?.querySelectorAll('[data-ringed]').length ?? 0;
  }

  /** The chalk of the line being drawn on the board with this name (`error` when illegal), or null. */
  preview(name: string): string | null {
    const line = this.findImage(name)?.querySelector<SVGElement>('[data-preview]');
    return line?.dataset['preview'] ?? null;
  }

  /** What live regions currently say to screen readers (status and alert texts), in page order. */
  get announced(): string[] {
    return [...this.root.querySelectorAll('[role="status"], [role="alert"], [aria-live]')]
      .filter((el) => el.getAttribute('aria-live') !== 'off')
      .map((el) => this.text(el))
      .filter(Boolean);
  }

  /**
   * Draws a curve on the game board, as a finger does: presses at the first point, drags through
   * the others and lifts at the last. Points are in board units (a BOARD_SIZE square).
   */
  async drawCurve(points: readonly Point[]): Promise<void> {
    await this.startCurve(points);
    this.pointer('pointerup', points[points.length - 1]);
    await this.settle();
  }

  /** Presses at the first point and drags through the others, without lifting the finger. */
  async startCurve(points: readonly Point[]): Promise<void> {
    this.pointer('pointerdown', points[0]);
    for (const point of points.slice(1)) {
      this.pointer('pointermove', point);
    }
    await this.settle();
  }

  /**
   * Sends a pointer event to the game board at a point in board units. jsdom has no layout, so
   * the board is given the screen's size: the square board sits centred in it, as in a browser.
   */
  private pointer(type: string, [x, y]: Point): void {
    const svg = this.findImage('Game board')?.querySelector('svg');
    if (!svg) {
      throw new Error(`No game board on ${this.path}`);
    }
    const { width, height } = FakeScreen.size ?? DEFAULT_SCREEN;
    svg.getBoundingClientRect = () => new DOMRect(0, 0, width, height);
    const scale = Math.min(width, height) / BOARD_SIZE;
    const left = (width - BOARD_SIZE * scale) / 2;
    const top = (height - BOARD_SIZE * scale) / 2;
    const init: PointerEventInit = {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      clientX: left + x * scale,
      clientY: top + y * scale,
    };
    // jsdom may lack PointerEvent; a MouseEvent of the same type reaches the same listeners.
    svg.dispatchEvent(
      typeof PointerEvent === 'function'
        ? new PointerEvent(type, init)
        : new MouseEvent(type, init),
    );
  }

  /** Whether the control with this accessible name is marked as the current choice. */
  isChecked(name: string): boolean {
    return this.findControl(name)?.getAttribute('aria-checked') === 'true';
  }

  /** Whether the control with this accessible name is marked as the current one (e.g. the current step). */
  isCurrent(name: string): boolean {
    const current = this.findControl(name)?.getAttribute('aria-current');
    return !!current && current !== 'false';
  }

  /** Whether the tab with this accessible name is the selected one. */
  isSelected(name: string): boolean {
    return this.findControl(name)?.getAttribute('aria-selected') === 'true';
  }

  /** Text of the main content: headings and paragraphs, whitespace collapsed. */
  get pageText(): string {
    return this.text(this.root.querySelector('main'));
  }

  /** The rows of the table with this caption, each as its cells' text (header row first). */
  table(caption: string): string[][] {
    const table = [...this.root.querySelectorAll('table')].find(
      (el) => this.text(el.querySelector('caption')) === caption,
    );
    return [...(table?.querySelectorAll('tr') ?? [])].map((row) =>
      [...row.querySelectorAll('th, td')].map((cell) => this.text(cell)),
    );
  }

  /**
   * Lets time pass without touching anything. Needs `vi.useFakeTimers({ toFake: ['setInterval',
   * 'clearInterval'] })` in the spec (only intervals, so Angular's own timeouts stay real).
   */
  async wait(ms: number): Promise<void> {
    vi.advanceTimersByTime(ms);
    await this.settle();
  }

  /** Whether a choice group (ARIA radiogroup) with this name is on screen, e.g. `Difficulty`. */
  hasChoice(group: string): boolean {
    return this.findGroup(group) !== null;
  }

  /** The option currently chosen in a choice group, e.g. `Sprouts` in `Game`; '' when none. */
  chosen(group: string): string {
    const option = this.options(group).find((el) => el.getAttribute('aria-checked') === 'true');
    return option ? this.accessibleName(option) : '';
  }

  /** Names of the options in a choice group that can be picked (not disabled), in order. */
  available(group: string): string[] {
    return this.options(group)
      .filter((el) => !(el as HTMLButtonElement).disabled)
      .map((el) => this.accessibleName(el));
  }

  /** Picks an option in a choice group, e.g. `choose('Game', 'Brussels Sprouts')`. */
  async choose(group: string, option: string): Promise<void> {
    const control = this.options(group).find((el) => this.accessibleName(el) === option);
    if (!control) {
      throw new Error(`No option "${option}" in "${group}" on ${this.path}`);
    }
    await this.tapElement(control);
  }

  /** Whether a text field with this label is on screen. */
  hasField(label: string): boolean {
    return this.findField(label) !== null;
  }

  /** What a text field or counter with this label currently shows, e.g. `Player 1` or `Dots`. */
  valueOf(label: string): string {
    const field = this.findField(label);
    if (field) {
      return field.value;
    }
    const counter = [...this.root.querySelectorAll('output')].find(
      (el) => this.accessibleName(el) === label,
    );
    if (!counter) {
      throw new Error(`No field or counter "${label}" on ${this.path}`);
    }
    return this.text(counter);
  }

  /** Replaces what is typed in the text field with this label. */
  async type(label: string, text: string): Promise<void> {
    const field = this.findField(label);
    if (!field) {
      throw new Error(`No text field "${label}" on ${this.path}`);
    }
    field.focus();
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    await this.settle();
  }

  /** Whether the button with this name is on screen and can be pressed. */
  isEnabled(name: string): boolean {
    const control = this.findControl(name);
    return !!control && !(control as HTMLButtonElement).disabled;
  }

  /** Whether this text is shown anywhere on the page. */
  shows(text: string): boolean {
    return this.text(this.root).includes(text);
  }

  /** The turn pill: whose move it reads and the chalk colour of its dot (e.g. `lime`). */
  get turn(): { text: string; colour: string } | null {
    const pill = this.root.querySelector<HTMLElement>('[data-turn-pill]');
    if (!pill) {
      return null;
    }
    const dot = pill.querySelector<HTMLElement>('[data-chalk]');
    return { text: this.text(pill), colour: dot?.dataset['chalk'] ?? '' };
  }

  /** The result sheet at the end of a game: its winner line and that line's chalk; null when not shown. */
  get result(): { winner: string; colour: string } | null {
    const sheet = [...this.root.querySelectorAll('[role="dialog"]')].find(
      (el) => this.accessibleName(el) === 'Game over',
    );
    const line = sheet?.querySelector<HTMLElement>('[data-winner]');
    if (!line) {
      return null;
    }
    return { winner: this.text(line), colour: line.dataset['winner'] ?? '' };
  }

  /** The players listed beside the board, in order: name and chalk (`dim` for the Computer). */
  get players(): { name: string; colour: string }[] {
    const list = [...this.root.querySelectorAll('[role="list"], ul')].find(
      (el) => this.accessibleName(el) === 'Players',
    );
    return [...(list?.querySelectorAll<HTMLElement>('[data-chalk]') ?? [])].map((el) => ({
      name: this.text(el),
      colour: el.dataset['chalk'] ?? '',
    }));
  }

  /** Taps the button or link with this accessible name and waits for the app to settle. */
  async tap(name: string): Promise<void> {
    const control = this.findControl(name);
    if (!control) {
      throw new Error(`No button or link named "${name}" on ${this.path}`);
    }
    await this.tapElement(control);
  }

  /**
   * Taps a control inside the element with this ARIA role and name, e.g. `tapIn('menu', 'Menu',
   * 'How to play')` when a page control has the same name as a menu item.
   */
  async tapIn(role: string, name: string, control: string): Promise<void> {
    const container = [...this.root.querySelectorAll(`[role="${role}"]`)].find(
      (el) => this.accessibleName(el) === name,
    );
    const target = [
      ...(container?.querySelectorAll<HTMLElement>('button, a, [role^="menuitem"]') ?? []),
    ].find((el) => this.accessibleName(el) === control);
    if (!target) {
      throw new Error(`No control "${control}" in ${role} "${name}" on ${this.path}`);
    }
    await this.tapElement(target);
  }

  /** Taps an empty spot of the page, outside any control or overlay. */
  async tapOutside(): Promise<void> {
    const page = this.root.querySelector('main') ?? this.root;
    this.pointAt(page);
    page.click();
    await this.settle();
  }

  /** Presses Android's hardware back button. Needs a `FakePlatform` in the boot `providers`. */
  async pressBack(): Promise<void> {
    const platform = TestBed.inject(PlatformAdapter);
    if (!(platform instanceof FakePlatform)) {
      throw new Error('pressBack() needs a FakePlatform: boot with providers: [fake.provider]');
    }
    platform.pressBack();
    await this.settle();
  }

  /** Presses a key on the focused element (or the page), e.g. `Escape` or `Tab`. */
  async press(key: string, modifiers: { shift?: boolean } = {}): Promise<void> {
    const target = document.activeElement ?? document.body;
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        shiftKey: !!modifiers.shift,
        bubbles: true,
        cancelable: true,
      }),
    );
    await this.settle();
  }

  async settle(): Promise<void> {
    await this.fixture.whenStable();
    // A history move (Back) reaches the router as a popstate on a later task, as in a browser.
    await new Promise((resolve) => setTimeout(resolve));
    await this.fixture.whenStable();
  }

  /** A finger or mouse going down on the element, as happens before every tap. */
  private pointAt(el: Element): void {
    el.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  }

  private async tapElement(control: HTMLElement): Promise<void> {
    this.pointAt(control);
    control.focus();
    control.click();
    await this.settle();
  }

  private findImage(name: string): Element | undefined {
    return [...this.root.querySelectorAll('[role="img"]')].find(
      (el) => this.accessibleName(el) === name,
    );
  }

  private findGroup(group: string): Element | null {
    return (
      [...this.root.querySelectorAll('[role="radiogroup"]')].find(
        (el) => this.accessibleName(el) === group,
      ) ?? null
    );
  }

  private listItems(list: string): Element[] {
    const container = [...this.root.querySelectorAll('ul, ol, [role="list"]')].find(
      (el) => this.accessibleName(el) === list,
    );
    return container ? [...container.children].filter((el) => el.matches('li')) : [];
  }

  private options(group: string): HTMLElement[] {
    const container = this.findGroup(group);
    if (!container) {
      throw new Error(`No choice "${group}" on ${this.path}`);
    }
    return [...container.querySelectorAll<HTMLElement>('[role="radio"]')];
  }

  /** A text field found by its visible label (`<label>` wrapping it) or aria-label. */
  private findField(label: string): HTMLInputElement | null {
    const inputs = this.root.querySelectorAll<HTMLInputElement>('input');
    return (
      [...inputs].find((input) => {
        const own = input.getAttribute('aria-label')?.trim();
        const wrapping = input.closest('label');
        const labelText = wrapping ? this.text(wrapping) : '';
        return (own || labelText) === label;
      }) ?? null
    );
  }

  private get root(): HTMLElement {
    return this.fixture.nativeElement as HTMLElement;
  }

  /** The control with this name, looked up first in the top modal (as a screen reader would). */
  private findControl(name: string): HTMLElement | null {
    const modal = [...this.root.querySelectorAll('[aria-modal="true"]')].at(-1);
    for (const scope of modal ? [modal, this.root] : [this.root]) {
      const controls = scope.querySelectorAll<HTMLElement>('button, a, [role="button"]');
      const found = [...controls].find((el) => this.accessibleName(el) === name);
      if (found) {
        return found;
      }
    }
    return null;
  }

  private accessibleName(el: Element): string {
    return el.getAttribute('aria-label')?.trim() || this.text(el);
  }

  /** Visible text as assistive tech reads it: content hidden with aria-hidden does not count. */
  private text(el: Element | null): string {
    if (!el) {
      return '';
    }
    const copy = el.cloneNode(true) as Element;
    copy.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove());
    return copy.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }
}
