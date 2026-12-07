import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LanguageMenu } from './ui/language-menu';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LanguageMenu],
  template: '<router-outlet /><app-language-menu />',
  host: { class: 'block min-h-dvh bg-ground text-chalk font-ui' },
})
export class App {}
