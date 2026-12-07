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
    await TestBed.inject(Router).navigateByUrl(options.url ?? '/');
    await driver.settle();
    return driver;
  }

  /** The current path, e.g. `/new`. */
  get path(): string {
    return TestBed.inject(Location).path() || '/';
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

  /** Taps the button or link with this accessible name and waits for the app to settle. */
  async tap(name: string): Promise<void> {
    const control = this.findControl(name);
    if (!control) {
      throw new Error(`No button or link named "${name}" on ${this.path}`);
    }
    control.click();
    await this.settle();
  }

  async settle(): Promise<void> {
    await this.fixture.whenStable();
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

  private text(el: Element | null): string {
    return el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }
}
