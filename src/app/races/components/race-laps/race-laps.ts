import { afterNextRender, Component, computed, input, signal } from '@angular/core';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import type { EChartsOption, LineSeriesOption } from 'echarts';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { DataZoomComponent, GridComponent, MarkPointComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { buildLapDrivers, formatLapTime, LapDriver } from '../../utils/lap-chart';

echarts.use([LineChart, GridComponent, TooltipComponent, MarkPointComponent, DataZoomComponent, SVGRenderer]);

const FONT = 'Orbitron, sans-serif';
const MONO = "'Roboto Mono', monospace";

type LapView = 'positions' | 'gaps' | 'times';

const VIEWS: { id: LapView; label: string; title: string; note: string }[] = [
  { id: 'positions', label: 'Positions', title: 'Évolution des positions', note: 'Les losanges marquent les passages aux stands.' },
  { id: 'gaps', label: 'Écarts', title: 'Écart au leader', note: 'Écart cumulé au leader à la fin de chaque tour (sous voiture de sécurité, les écarts se resserrent).' },
  { id: 'times', label: 'Temps au tour', title: 'Temps au tour', note: 'Les tours lents (neutralisations, stands) sont hors échelle : la molette règle l\'échelle des temps, la barre sous le graphique choisit les tours.' },
];

@Component({
  selector: 'app-race-laps',
  imports: [NgxEchartsDirective],
  providers: [provideEchartsCore({ echarts })],
  templateUrl: './race-laps.html',
  styleUrl: './race-laps.css'
})
export class RaceLaps {
  readonly results = input.required<RaceResultModel[]>();

  readonly views = VIEWS;
  readonly initOpts = { renderer: 'svg' as const };
  /** ECharts ne peut pas être rendu côté serveur. */
  readonly isBrowser = signal(false);
  readonly view = signal<LapView>('positions');
  readonly drivers = computed(() => buildLapDrivers(this.results()));
  /** null = tous les pilotes. */
  readonly selectedIds = signal<Set<string> | null>(null);
  readonly current = computed(() => VIEWS.find(v => v.id === this.view())!);
  readonly chartOptions = computed(() => {
    const ids = this.selectedIds();
    return this.buildOptions(this.drivers().filter(d => !ids || ids.has(d.id)));
  });

  constructor() {
    afterNextRender(() => this.isBrowser.set(true));
  }

  isSelected(id: string): boolean {
    return this.selectedIds()?.has(id) ?? true;
  }

  toggle(id: string) {
    const ids = new Set(this.selectedIds() ?? this.drivers().map(d => d.id));
    ids.has(id) ? ids.delete(id) : ids.add(id);
    this.selectedIds.set(ids);
  }

  selectTop(count?: number) {
    this.selectedIds.set(count ? new Set(this.drivers().slice(0, count).map(d => d.id)) : null);
  }

  private buildOptions(drivers: LapDriver[]): EChartsOption {
    const view = this.view();
    const totalLaps = Math.max(0, ...drivers.map(d => d.lapTimesMs.length));
    const format = view === 'positions' ? (v: number) => `P${v}`
      : view === 'gaps' ? (v: number) => v ? `+${(v / 1000).toFixed(1)} s` : 'Leader'
      : formatLapTime;
    const zoom = view === 'times' ? this.lapTimeRange(drivers) : null;
    const values = (d: LapDriver) => view === 'positions' ? d.positions : view === 'gaps' ? d.gapsMs : d.lapTimesMs;

    return {
      textStyle: { fontFamily: FONT },
      animationDuration: 400,
      // Positions et écarts : étiquettes courtes (« 20 », « 45s », « VER »), 45 px suffisent
      grid: view === 'times' ? { left: 70, right: 70, top: 20, bottom: 90 } : { left: 45, right: 45, top: 20, bottom: 45 },
      tooltip: {
        trigger: 'axis',
        confine: true,
        axisPointer: { type: 'line', lineStyle: { color: '#777', type: 'dashed' } },
        backgroundColor: 'rgba(17, 18, 21, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.15)',
        textStyle: { color: '#e6e6e6', fontSize: 13, fontFamily: FONT },
        formatter: params => {
          const lap = (Array.isArray(params) ? params[0] : params).dataIndex;
          const rows = drivers
            .filter(d => values(d)[lap] != null)
            .sort((a, b) => values(a)[lap]! - values(b)[lap]!)
            .map(d => `
              <div style="display:flex;align-items:center;gap:8px;line-height:1.7">
                <span style="width:9px;height:9px;border-radius:2px;background:${d.color}"></span>
                <span style="flex:1">${d.code}</span>
                <strong style="font-family:${MONO};margin-left:16px">${format(values(d)[lap]!)}</strong>
              </div>`);
          return `<div style="font-weight:700;margin-bottom:6px">Tour ${lap + 1}</div>${rows.join('')}`;
        }
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: Array.from({ length: totalLaps }, (_, i) => i + 1),
        name: 'Tour',
        nameTextStyle: { color: '#a0a0a0', fontSize: 13 },
        // onZero : sinon l'axe suit le 0 de l'axe Y inversé et passe en haut
        axisLine: { onZero: false, lineStyle: { color: '#555' } },
        axisTick: { show: false },
        // Un numéro sur trois au-delà de 30 tours : sinon ils se touchent
        axisLabel: { color: '#a0a0a0', fontFamily: MONO, fontSize: 15, margin: 12, interval: totalLaps > 30 ? 2 : 0 }
      },
      yAxis: {
        type: 'value',
        inverse: view !== 'times',
        ...(view === 'positions' ? { min: 1, max: Math.max(1, this.drivers().length), interval: 1 } : {}),
        ...(view === 'gaps' ? { min: 0 } : { scale: true }),
        axisLabel: { color: '#a0a0a0', fontFamily: MONO, fontSize: 15, formatter: (v: number) =>
          view === 'positions' ? `${v}` : view === 'gaps' ? `${Math.round(v / 1000)}s` : formatLapTime(v).slice(0, -4) },
        splitLine: { show: view !== 'positions', lineStyle: { color: 'rgba(255, 255, 255, 0.07)', type: 'dashed' } }
      },
      // filterMode none : les tours hors échelle sortent du cadre sans couper les lignes
      dataZoom: zoom ? [
        { type: 'inside', yAxisIndex: 0, filterMode: 'none', ...zoom },
        { type: 'slider', xAxisIndex: 0, bottom: 15, height: 22, borderColor: '#3f4351', fillerColor: 'rgba(255, 30, 30, 0.15)', handleStyle: { color: '#FF1E1E' }, textStyle: { color: '#a0a0a0', fontFamily: MONO, fontSize: 12 }, labelFormatter: (_: number, lap: string) => 'Tour ' + lap }
      ] : [],
      series: drivers.map((d): LineSeriesOption => ({
        name: d.code,
        type: 'line' as const,
        data: values(d),
        color: d.color,
        smooth: view === 'positions' ? 0.3 : false,
        showSymbol: view === 'times',
        symbolSize: 5,
        lineStyle: { width: 2 },
        emphasis: { focus: 'series' as const, lineStyle: { width: 2 } },
        blur: { lineStyle: { opacity: 0.15 } },
        endLabel: { show: view !== 'times', formatter: d.code, color: d.color, fontFamily: MONO, fontSize: 13, fontWeight: 'bold' as const },
        markPoint: view === 'positions' ? {
          symbol: 'diamond',
          symbolSize: 11,
          label: { show: false },
          data: d.pitLaps.filter(lap => d.positions[lap - 1] != null)
            .map(lap => ({ name: `Arrêt tour ${lap}`, coord: [lap - 1, d.positions[lap - 1]!], itemStyle: { color: d.color, borderColor: '#15151e', borderWidth: 1.5 } }))
        } : undefined
      }))
    };
  }

  /** Plage initiale sur les tours représentatifs : les tours lents écraseraient le graphique. */
  private lapTimeRange(drivers: LapDriver[]) {
    const times = drivers.flatMap(d => d.lapTimesMs.slice(1)).filter((t): t is number => t != null).sort((a, b) => a - b);
    if (!times.length) return null;
    return {
      startValue: Math.floor((times[0] - 500) / 1000) * 1000,
      endValue: Math.ceil(times[times.length >> 1] * 1.06 / 1000) * 1000
    };
  }
}
