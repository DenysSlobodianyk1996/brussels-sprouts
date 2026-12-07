import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { DEFAULT_LANGUAGE, Language } from './translations';

/** The language the app speaks. Switching applies to every string on screen at once. */
@Injectable({ providedIn: 'root' })
export class AppLanguage {
  private readonly translate = inject(TranslateService);

  /** The current language. */
  readonly current = () => (this.translate.currentLang() as Language | null) ?? DEFAULT_LANGUAGE;

  choose(language: Language): void {
    this.translate.use(language);
  }
}
