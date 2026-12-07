import { Routes } from '@angular/router';

import { launchGuard } from './launch/launch';
import { GamePage } from './pages/game/game.page';
import { HistoryPage } from './pages/history/history.page';
import { RulesPage } from './pages/rules/rules.page';
import { NewGamePage } from './pages/new-game/new-game.page';
import { WelcomePage } from './pages/welcome/welcome.page';

export const routes: Routes = [
  { path: '', component: WelcomePage, canActivate: [launchGuard] },
  { path: 'new', component: NewGamePage },
  { path: 'game', component: GamePage },
  { path: 'history', component: HistoryPage },
  { path: 'rules', component: RulesPage },
  { path: '**', redirectTo: '' },
];
