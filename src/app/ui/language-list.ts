import { Component, inject, output } from '@angular/core';

import { AppLanguage } from '../i18n/language';
import { LANGUAGES, Language } from '../i18n/translations';

/**
 * The six languages by native name as `menuitemradio`s, the current one ticked. Place it inside a
 * `role="menu"`. Picking one applies it at once and emits `chosen`, so the host can close.
 */
@Component({
  selector: 'app-language-list',
  host: { class: 'contents' },
  template: `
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
  `,
})
export class LanguageList {
  readonly chosen = output<Language>();

  private readonly language = inject(AppLanguage);
  protected readonly languages = LANGUAGES;
  protected readonly current = this.language.current;

  protected choose(language: Language): void {
    this.language.choose(language);
    this.chosen.emit(language);
  }
}
