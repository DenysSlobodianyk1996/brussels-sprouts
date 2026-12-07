import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { GameMenu } from './ui/game-menu';
import { InfoPanel } from './ui/info-panel';
import { LanguageMenu } from './ui/language-menu';
import { LeaveDialog } from './ui/leave-dialog';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, GameMenu, LanguageMenu, InfoPanel, LeaveDialog],
  template:
    '<router-outlet /><app-game-menu /><app-language-menu /><app-info-panel /><app-leave-dialog />',
  host: { class: 'block min-h-dvh bg-ground text-chalk font-ui' },
})
export class App {}
