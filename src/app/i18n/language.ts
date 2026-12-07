import { DOCUMENT, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';

import { DEFAULT_LANGUAGE, LANGUAGES, Language } from './translations';

const STORAGE_KEY = 'language';

/**
 * The language the app speaks. Switching applies to every string on screen at once, to the page's
 * language attribute and title, and is remembered across visits.
 */
@Injectable({ providedIn: 'root' })
export class AppLanguage {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);

  constructor() {
    this.translate.onLangChange.pipe(takeUntilDestroyed()).subscribe(({ lang }) => {
      this.document.documentElement.lang = lang;
      this.title.setTitle(this.translate.instant('app.title'));
    });
  }

  /** The current language. */
  readonly current = () => (this.translate.currentLang() as Language | null) ?? DEFAULT_LANGUAGE;

  /** Opens the app in the remembered language, else the device language if supported, else English. */
  start(): void {
    this.translate.use(remembered() ?? fromDevice() ?? DEFAULT_LANGUAGE);
  }

  choose(language: Language): void {
    this.translate.use(language);
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Storage unavailable (private mode, quota): the choice lasts for this visit only.
    }
  }
}

function remembered(): Language | null {
  try {
    return supported(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/** The first of the device's preferred languages that the app speaks, e.g. `de-AT` gives `de`. */
function fromDevice(): Language | null {
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of preferred) {
    const language = supported(tag?.split('-')[0].toLowerCase() ?? null);
    if (language) {
      return language;
    }
  }
  return null;
}

function supported(code: string | null): Language | null {
  return LANGUAGES.find((language) => language.code === code)?.code ?? null;
}
