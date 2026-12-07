import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { AppLanguage } from '../i18n/language';
import { LANGUAGES, Language } from '../i18n/translations';
import { Overlay, OverlayStack } from './overlay-stack';

/** The language menu overlay: the six languages by native name, the current one ticked. */
@Component({
  selector: 'app-language-menu',
  imports: [Overlay, TranslatePipe],
  template: `
    @if (overlays.isOpen('language')) {
      <div
        appOverlay="language"
        role="menu"
        [attr.aria-label]="'language.menu' | translate"
        class="fixed top-[max(var(--space-12),calc(env(safe-area-inset-top)+var(--space-12)))] right-3 z-20 flex w-52 flex-col gap-0.5 rounded-card border border-line bg-board p-1.5 shadow-lg"
      >
        @for (language of languages; track language.code) {
          <button
            type="button"
            role="menuitemradio"
            [attr.aria-checked]="language.code === current()"
            [attr.lang]="language.code"
            class="flex min-h-11 items-center justify-between rounded-input px-3.5 text-left text-body text-chalk transition-colors duration-fast ease-chalk hover:bg-sheet focus-visible:outline-2 focus-visible:outline-chalk aria-checked:bg-sheet"
            (click)="choose(language.code)"
          >
            <span>{{ language.nativeName }}</span>
            <span aria-hidden="true">{{ language.code === current() ? '✓' : '' }}</span>
          </button>
        }
      </div>
    }
  `,
})
export class LanguageMenu {
  protected readonly overlays = inject(OverlayStack);
  private readonly language = inject(AppLanguage);
  protected readonly languages = LANGUAGES;
  protected readonly current = this.language.current;

  protected choose(language: Language): void {
    this.language.choose(language);
    this.overlays.close('language');
  }
}
