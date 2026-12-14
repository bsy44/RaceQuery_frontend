import { Component, Input } from '@angular/core';
import { SeasonResult } from '../../models/season-result.model';
import { getIsoFromGpName } from '../../utils/driver-utils';

@Component({
  selector: 'app-race-table-result',
  imports: [],
  templateUrl: './race-table-result.html',
  styleUrl: './race-table-result.css',
})
export class RaceTableResult {
  protected readonly getFlag = getIsoFromGpName;
  @Input() seasonResult!: SeasonResult;

  get races() {
    const results = this.seasonResult.results[this.seasonResult.driver[0]] ?? {};
    return this.seasonResult.gps.map(gp => ({
      gp,
      name: gp.replace(' Grand Prix', ''),
      result: results[gp] ?? '-'
    }));
  }
}
