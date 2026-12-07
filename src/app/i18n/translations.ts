import { Injectable } from '@angular/core';
import { TranslateLoader, TranslationObject } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr } from './fr';
import { it } from './it';
import { uk } from './uk';

/** Same keys as English, any string values: a missing or extra key fails type-checking. */
export type Translations = DeepStrings<typeof en>;
type DeepStrings<T> = { readonly [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> };

export type Language = 'en' | 'uk' | 'de' | 'fr' | 'it' | 'es';
export const DEFAULT_LANGUAGE: Language = 'en';

/** The six languages in menu order, each by its own (native) name. Never translated. */
export const LANGUAGES: readonly { code: Language; nativeName: string }[] = [
  { code: 'en', nativeName: 'English' },
  { code: 'uk', nativeName: 'Українська' },
  { code: 'de', nativeName: 'Deutsch' },
  { code: 'fr', nativeName: 'Français' },
  { code: 'it', nativeName: 'Italiano' },
  { code: 'es', nativeName: 'Español' },
];

/** Non-English languages are machine-assisted drafts marked for native review. */
export const TRANSLATIONS: Record<Language, Translations> = { en, uk, de, fr, it, es };

/** Serves translations from bundled TypeScript objects: no network, works offline. */
@Injectable()
export class BundledTranslationLoader implements TranslateLoader {
  getTranslation(lang: string): Observable<TranslationObject> {
    return of(TRANSLATIONS[lang as Language] ?? TRANSLATIONS[DEFAULT_LANGUAGE]);
  }
}
