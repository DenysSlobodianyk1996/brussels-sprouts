import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { AppLanguage } from '../i18n/language';
import { OverlayStack } from './overlay-stack';

/** The round button showing the current language code (EN, UK, ...); opens the language menu. */
@Component({
  selector: 'app-language-button',
  imports: [TranslatePipe],
  template: `
    <button
      #opener
      type="button"
      aria-haspopup="menu"
      [attr.aria-expanded]="overlays.isOpen('language')"
      [attr.aria-label]="'language.button' | translate"
      class="flex size-11 items-center justify-center rounded-pill bg-sheet font-hand text-h3 leading-none text-chalk uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk"
      (click)="overlays.toggle('language', opener)"
    >
      {{ current() }}
    </button>
  `,
})
export class LanguageButton {
  protected readonly overlays = inject(OverlayStack);
  protected readonly current = inject(AppLanguage).current;
}
