import { Component, inject, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DriverCard } from '../../../drivers/components/driver-card/driver-card';
import { Loading } from '../../../shared/components/loading/loading';
import { TeamDetailModel } from '../../models/teamDetail.model';
import { TeamService } from '../../services/team-service';
import { TeamBanner } from '../team-banner/team-banner';

@Component({
  selector: 'app-team-standing-detail',
  imports: [
    DecimalPipe,
    RouterLink,
    DriverCard,
    Loading,
    TeamBanner
  ],
  templateUrl: './team-detail.html',
  styleUrls: ['../../../shared/styles/detail-page.css', './team-detail.css'],
})
export class TeamDetail implements OnInit {
  private teamService = inject(TeamService)
  year!: number;
  idTeam!: string;
  team?: TeamDetailModel;
  hasError = false;

  constructor(
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.year = this.route.snapshot.params['season'];
    this.idTeam = this.route.snapshot.params['teamId'];

    if (typeof window !== 'undefined') {
      this.load();
    }
  }

  load(){
    this.hasError = false;

    this.teamService.getTeamDetail(this.idTeam, this.year).subscribe({
      next: result => this.team = result,
      error: () => this.hasError = true
    });
  }

}
