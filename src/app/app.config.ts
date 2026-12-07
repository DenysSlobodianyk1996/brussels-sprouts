import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideTranslateLoader, provideTranslateService } from '@ngx-translate/core';

import { routes } from './app.routes';
import { AppLanguage } from './i18n/language';
import { BundledTranslationLoader, DEFAULT_LANGUAGE } from './i18n/translations';
import { provideOfflineCache } from './offline/service-worker';
import { HardwareBack } from './platform/hardware-back';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideOfflineCache(),
    provideTranslateService({
      loader: provideTranslateLoader(BundledTranslationLoader),
      fallbackLang: DEFAULT_LANGUAGE,
    }),
    provideAppInitializer(() => inject(AppLanguage).start()),
    provideAppInitializer(() => inject(HardwareBack).start()),
  ],
};
