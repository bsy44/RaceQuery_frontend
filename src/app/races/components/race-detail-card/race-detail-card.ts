import { Component, Input } from '@angular/core';
import { DatePipe } from "@angular/common";
import { sessionInfo } from '../../utils/race-utils';

@Component({
  selector: 'app-race-detail-card',
    imports: [
        DatePipe
    ],
  templateUrl: './race-detail-card.html',
  styleUrl: './race-detail-card.css'
})
export class RaceDetailCard {
  @Input() sessionName!: string;
  @Input() sessionDate!: any;

  get session() {
    return sessionInfo(this.sessionName);
  }
}
