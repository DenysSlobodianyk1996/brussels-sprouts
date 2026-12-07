import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { InfoPanel } from './ui/info-panel';
import { LanguageMenu } from './ui/language-menu';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LanguageMenu, InfoPanel],
  template: '<router-outlet /><app-language-menu /><app-info-panel />',
  host: { class: 'block min-h-dvh bg-ground text-chalk font-ui' },
})
export class App {}
