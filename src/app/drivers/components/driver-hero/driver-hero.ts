import { Component, Input } from '@angular/core';
import { DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { NAME_TO_ISO } from '../../../shared/nationalities';
import { getDriverColor } from '../../../shared/team-colors';
import { DriverStats } from '../../models/driverStats.model';
import { GoBackButton } from '../../../shared/components/go-back-button/go-back-button';
import { ImgFallbackDirective } from '../../../shared/directives/img-fallback.directive';

@Component({
  selector: 'app-driver-hero',
  imports: [
    DatePipe,
    DecimalPipe,
    NgClass,
    GoBackButton,
    ImgFallbackDirective
  ],
  templateUrl: './driver-hero.html',
  styleUrls: ['../../../shared/styles/hero.css', './driver-hero.css'],
})
export class DriverHero {
  protected readonly NAME_TO_ISO = NAME_TO_ISO;
  @Input() season!: number;
  @Input() driver!: DriverStats;

  get firstName(): string {
    const { fullName, familyName } = this.driver.Driver;
    return fullName.replace(familyName, '').trim();
  }

  get teamColor(): string {
    return getDriverColor(this.driver.Driver.team_id, 0);
  }

  getAge(dateOfBirth: string): number {
    const birthDate = new Date(dateOfBirth);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }
}
