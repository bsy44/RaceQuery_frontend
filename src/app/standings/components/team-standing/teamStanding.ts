import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableStanding } from '../table-standing/table-standing';
import { TeamStandingModel } from '../../models/teamStanding.model';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { StandingsService } from '../../services/standings-service';
import { CommonModule } from '@angular/common';
import {SeoService} from '../../../shared/services/seo.service';

@Component({
  selector: 'app-team-standing',
  standalone: true,
  templateUrl: './teamsStanding.html',
  imports: [
    FormsModule,
    TableStanding,
    PageHeader,
    CommonModule
  ],
  styleUrls: ['./teamStanding.css']
})
export class TeamStanding implements OnInit {
  private readonly standingService = inject(StandingsService);
  private readonly seoService = inject(SeoService);

  teamList: TeamStandingModel[] = [];
  columns = ['Pos.', 'Écurie', 'Points', 'Évo.'];

  isLoading = true;
  hasError = false;

  ngOnInit() {
    this.updateSeo();
    this.load();
  }

  load(){
    this.isLoading = true;
    this.hasError = false;
    this.standingService.getTeamStandings().subscribe({
      next: (data) => {
        this.teamList = data;
        this.isLoading = false;
      },
      error: () => {
        this.hasError = true;
        this.isLoading = false;
      }
    });
  }

  private updateSeo(){
    this.seoService.updateMeta(
      `Classement constructeur F1 ${this.selectedYear}`,
      `Consultez le classement constructeur du championnat du monde de Formule 1 pour la saison ${this.selectedYear}.
       Suivez l'évolution des points, les positions et la lutte pour le titre mondial.`
    );
  }

  onYearChange(year: number): void {
    this.standingService.setYear(year);
    this.updateSeo();
    this.load();
  }

  get years(): number[] {
    return this.standingService.years;
  }

  get selectedYear(): number {
    return this.standingService.selectedYear;
  }
}
