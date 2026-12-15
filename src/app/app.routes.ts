import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { Dashboard } from './home/components/dashboard/dashboard';
import { DriverStanding } from './standings/components/driver-standing/driver-standing';
import { TeamStanding } from './standings/components/team-standing/teamStanding';
import { RaceResult } from './races/components/race-result/race-result';
import { RaceDetail } from './races/components/race-details/race-detail';
import { Race } from './races/components/race/race';
import { Team } from './teams/components/team/team';
import { TeamDetail } from './teams/components/team-detail/team-detail';
import { DriverDetail } from './drivers/components/driver-detail/driver-detail';
import { Driver } from './drivers/components/driver/driver';
import { HeadToHead } from './drivers/components/head-to-head/head-to-head';
import {Error} from './core/components/error/error';

export const routes: Routes = [
  {path: 'home', component: Dashboard},
  {path: 'pilotes', component: Driver},
  {path: 'pilotes/face-to-face', component: HeadToHead},
  {path: 'pilotes/:season/:driverId', component: DriverDetail},
  {path: 'driver/standings', component: DriverStanding},
  {path: 'teams', component: Team},
  {path: 'teams/:season/:teamId', component: TeamDetail},
  {path: 'team/standings', component: TeamStanding},
  {path: 'races', component: Race},
  {path: 'races/:season/:gpName/results', component: RaceResult},
  {path: 'races/:season/:gpName/details', component: RaceDetail},
  {
    path: 'standings/evolution',
    // Chargé à la demande : ECharts ne pèse pas sur les autres pages
    loadComponent: () => import('./home/components/championship-chart/championship-chart').then(m => m.ChampionshipChart)
  },
  {path: '', redirectTo:'home', pathMatch: 'full' },
  {path: '**', component: Error }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
