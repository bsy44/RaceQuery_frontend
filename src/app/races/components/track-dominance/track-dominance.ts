import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RaceService } from '../../services/race-service';
import { dominanceSegments, TrackDominance } from '../../utils/track-dominance';
import { formatLapTime } from '../../utils/lap-chart';
import { getDriverColor } from '../../../shared/team-colors';

/** Jaune : aucune écurie ne l'utilise. */
const SAME_TEAM_COLOR = '#ffd400';

@Component({
  selector: 'app-track-dominance',
  imports: [FormsModule],
  templateUrl: './track-dominance.html',
  styleUrl: './track-dominance.css'
})
export class TrackDominanceMap {
  private readonly raceService = inject(RaceService);

  readonly season = input.required<number>();
  readonly round = input.required<number>();
  readonly results = input.required<RaceResultModel[]>();

  readonly sides = [0, 1] as const;
  readonly formatLapTime = formatLapTime;
  readonly data = signal<TrackDominance | null>(null);
  /** Codes des deux pilotes comparés ; par défaut les deux premiers. */
  readonly picked = signal<[string, string] | null>(null);

  readonly selected = computed(() => {
    const drivers = this.data()?.drivers ?? [];
    return this.picked() ?? [drivers[0]?.code, drivers[1]?.code] as [string, string];
  });
  readonly pair = computed(() => this.selected().map(code => this.data()?.drivers.find(d => d.code === code)));
  readonly colors = computed(() => {
    const teams = this.selected().map(code => this.results().find(r => r.code === code)?.team_id ?? '');
    // Deux coéquipiers : leurs nuances d'écurie sont trop proches sur la carte
    return [getDriverColor(teams[0], 0), teams[0] === teams[1] ? SAME_TEAM_COLOR : getDriverColor(teams[1], 0)];
  });
  readonly segments = computed(() => {
    const [a, b] = this.pair();
    const track = this.data()?.track ?? [];
    return a && b && track.length ? dominanceSegments(track, a.times_ms, b.times_ms) : [];
  });
  readonly viewBox = computed(() => {
    const track = this.data()?.track ?? [];
    const xs = track.map(p => p[0]), ys = track.map(p => -p[1]);
    const pad = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 0.05;
    return `${Math.min(...xs) - pad} ${Math.min(...ys) - pad} ${Math.max(...xs) - Math.min(...xs) + 2 * pad} ${Math.max(...ys) - Math.min(...ys) + 2 * pad}`;
  });
  readonly outline = computed(() => (this.data()?.track ?? []).map(([x, y]) => `${x},${-y}`).join(' '));
  /** Part des mini-secteurs gagnés par chaque pilote, en %. */
  readonly shares = computed(() => {
    const segments = this.segments();
    return this.sides.map(side => Math.round(segments.filter(s => s.winner === side).length / (segments.length || 1) * 100));
  });

  constructor() {
    effect(onCleanup => {
      this.data.set(null);
      this.picked.set(null);
      const sub = this.raceService.getTrackDominance(this.season(), this.round())
        .subscribe({ next: data => this.data.set(data), error: () => this.data.set({ track: [], drivers: [] }) });
      onCleanup(() => sub.unsubscribe());
    });
  }

  pick(side: 0 | 1, code: string) {
    const next = [...this.selected()] as [string, string];
    next[side] = code;
    this.picked.set(next);
  }
}
