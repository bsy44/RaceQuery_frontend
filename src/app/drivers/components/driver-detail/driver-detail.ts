import { Component, inject, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DriverService } from '../../services/driver.service';
import { DriverStats } from '../../models/driverStats.model';
import { SeasonResult } from '../../models/season-result.model';
import { RaceTableResult } from '../race-table-result/race-table-result';
import { DriverHero } from '../driver-hero/driver-hero';
import { Loading } from '../../../shared/components/loading/loading';

@Component({
  selector: 'app-driver-standing-detail',
  imports: [
    DecimalPipe,
    RaceTableResult,
    DriverHero,
    Loading
  ],
  templateUrl: './driver-detail.html',
  styleUrl: '../../../shared/styles/detail-page.css',
})
export class DriverDetail implements OnInit {
  private driverService = inject(DriverService);
  driverId!: string;
  season!: number;
  seasonResult?: SeasonResult;
  driver?: DriverStats;
  hasError = false;

  constructor(
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.season = this.route.snapshot.params['season'];
    this.driverId = this.route.snapshot.params['driverId'];
    this.load();
  }

  load(){
    this.hasError = false;

    this.driverService.getDriverStats(this.season, this.driverId).subscribe({
      next: data => this.driver = data,
      error: () => this.hasError = true
    });

    // Sans les résultats, la page reste utile : seule leur section est masquée
    this.driverService.getSeasonResult(this.season, this.driverId).subscribe({
      next: data => this.seasonResult = data,
      error: () => this.seasonResult = undefined
    });
  }

}
