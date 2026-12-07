import { Location } from '@angular/common';
import { Provider } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { App } from '../app/app';
import { appConfig } from '../app/app.config';

export interface BootOptions {
  /** The path the player opens, e.g. `/` or `/game`. */
  url?: string;
  /** Extra providers that override the real ones (e.g. a fake platform adapter). */
  providers?: Provider[];
}

/**
 * Drives the whole app the way a player does: boots the real app (router,
 * translations, localStorage) in jsdom and acts on what is on screen.
 * Find things by their visible text or accessible name, never by CSS class.
 */
export class AppDriver {
  private constructor(private readonly fixture: ComponentFixture<App>) {}

  static async boot(options: BootOptions = {}): Promise<AppDriver> {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, ...(options.providers ?? [])],
    });
    const fixture = TestBed.createComponent(App);
    const driver = new AppDriver(fixture);
    const router = TestBed.inject(Router);
    // As app bootstrap does: follow history moves (Back), so `Location.back()` changes the page.
    router.setUpLocationChangeListener();
    await router.navigateByUrl(options.url ?? '/');
    await driver.settle();
    return driver;
  }

  /**
   * Closes the app and opens it again at the same path, as a browser reload does: everything in
   * memory is gone, localStorage stays. Pass the same `providers` the first boot had, if any.
   */
  async reload(options: Omit<BootOptions, 'url'> = {}): Promise<AppDriver> {
    const url = this.path;
    this.fixture.destroy();
    TestBed.resetTestingModule();
    return AppDriver.boot({ ...options, url });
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

  /** Taps the button or link with this accessible name and waits for the app to settle. */
  async tap(name: string): Promise<void> {
    const control = this.findControl(name);
    if (!control) {
      throw new Error(`No button or link named "${name}" on ${this.path}`);
    }
    this.pointAt(control);
    control.focus();
    control.click();
    await this.settle();
  }

  /** Taps an empty spot of the page, outside any control or overlay. */
  async tapOutside(): Promise<void> {
    const page = this.root.querySelector('main') ?? this.root;
    this.pointAt(page);
    page.click();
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

  private get root(): HTMLElement {
    return this.fixture.nativeElement as HTMLElement;
  }

  private findControl(name: string): HTMLElement | null {
    const controls = this.root.querySelectorAll<HTMLElement>('button, a, [role="button"]');
    return [...controls].find((el) => this.accessibleName(el) === name) ?? null;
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
