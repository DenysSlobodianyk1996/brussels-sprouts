import { Routes } from '@angular/router';

import { NewGamePage } from './pages/new-game/new-game.page';
import { WelcomePage } from './pages/welcome/welcome.page';

export const routes: Routes = [
  { path: '', component: WelcomePage },
  { path: 'new', component: NewGamePage },
];
