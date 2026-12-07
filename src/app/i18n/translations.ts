import { Injectable } from '@angular/core';
import { TranslateLoader, TranslationObject } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { en } from './en';

/** Same keys as English, any string values: a missing or extra key fails type-checking. */
export type Translations = DeepStrings<typeof en>;
type DeepStrings<T> = { readonly [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> };

export type Language = 'en';
export const DEFAULT_LANGUAGE: Language = 'en';

const languages: Record<Language, Translations> = { en };

/** Serves translations from bundled TypeScript objects: no network, works offline. */
@Injectable()
export class BundledTranslationLoader implements TranslateLoader {
  getTranslation(lang: string): Observable<TranslationObject> {
    return of(languages[lang as Language] ?? languages[DEFAULT_LANGUAGE]);
  }
}
