import { Component, Input } from '@angular/core';
import { DecimalPipe, NgClass } from '@angular/common';
import { NAME_TO_ISO } from '../../../shared/nationalities';
import { GoBackButton } from '../../../shared/components/go-back-button/go-back-button';
import { TeamDetailModel } from '../../models/teamDetail.model';

@Component({
  selector: 'app-team-banner',
  imports: [
    DecimalPipe,
    GoBackButton,
    NgClass
  ],
  templateUrl: './team-banner.html',
  styleUrls: ['../../../shared/styles/hero.css', './team-banner.css'],
})
export class TeamBanner {
  protected readonly NAME_TO_ISO = NAME_TO_ISO;

  @Input() team!: TeamDetailModel;
}
