import { Component, Input } from '@angular/core';
import { Tyre } from '../tyre/tyre';

const COMPOUND_NAMES: Record<string, string> = {
  SOFT: 'Soft',
  MEDIUM: 'Medium',
  HARD: 'Hard',
  INTERMEDIATE: 'Intermediate',
  WET: 'Wet',
};

@Component({
  selector: 'app-race-stints',
  imports: [Tyre],
  templateUrl: './race-stints.html',
  styleUrls: ['../../styles/tyre-colors.css', './race-stints.css']
})
export class RaceStints {
  drivers: RaceResultModel[] = [];
  totalLaps = 0;
  compounds: string[] = [];

  @Input() set results(results: RaceResultModel[]) {
    this.drivers = results.filter(r => r.stints?.length);
    const stints = this.drivers.flatMap(r => r.stints!);
    this.totalLaps = Math.max(0, ...stints.map(s => s.end));
    this.compounds = [...Object.keys(COMPOUND_NAMES), 'UNKNOWN'].filter(c => stints.some(s => s.compound === c));
  }

  compoundName(compound: string): string {
    return COMPOUND_NAMES[compound] ?? 'Unknown';
  }

  describe(r: RaceResultModel): string {
    const stints = r.stints!;
    const stops = stints.slice(0, -1).map((s, i) => `tour ${s.end} en ${this.compoundName(stints[i + 1].compound)}`);
    return `${r.last_name} : départ en ${this.compoundName(stints[0].compound)}, `
      + (stops.length ? `arrêts au ${stops.join(', ')}` : 'aucun arrêt')
      + `, ${stints[stints.length - 1].end} tours.`;
  }
}
