import {Component, inject, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {of} from 'rxjs';
import {GoBackButton} from '../../../shared/components/go-back-button/go-back-button';
import {RaceDetailCard} from '../race-detail-card/race-detail-card';
import {RaceService} from '../../services/race-service';
import {RaceModel} from '../../models/race.model';
import {NAME_TO_ISO} from "../../../shared/nationalities";

@Component({
  selector: 'app-race-details',
  templateUrl: './race-detail.html',
  imports: [GoBackButton, RaceDetailCard],
  styleUrls: ['./race-detail.css']
})
export class RaceDetail implements OnInit {
  raceService: RaceService = inject(RaceService);
  round!: number;
  season!: number;
  race!: RaceModel;

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    const nav = this.router.lastSuccessfulNavigation;
    this.season = +this.route.snapshot.paramMap.get('season')!;

    // Ouverte depuis un lien ou rechargée, la page n'a pas la manche : on la retrouve d'après l'URL
    const round = nav?.extras?.state?.['round'];
    (round ? of(round) : this.raceService.getRound(this.season, this.route.snapshot.paramMap.get('gpName')!))
      .subscribe(found => {
        if (found) {
          this.round = found;
          this.load();
        }
      });
  }

  load(){
    this.raceService.getRace(this.season, this.round).subscribe((result) => {
      this.race = result;
    })
  }

    protected readonly NAME_TO_ISO = NAME_TO_ISO;
}
