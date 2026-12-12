import { afterNextRender, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import type { EChartsOption } from 'echarts';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { LabelLayout } from 'echarts/features';
import { SVGRenderer } from 'echarts/renderers';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { Loading } from '../../../shared/components/loading/loading';
import { SeoService } from '../../../shared/services/seo.service';
import { getDriverColor } from '../../../shared/team-colors';
import { DriverService } from '../../../drivers/services/driver.service';
import { getIsoFromGpName } from '../../../drivers/utils/driver-utils';
import { ChampionshipEvolutionModel, DriverSeries, EvolutionRound } from '../../../drivers/models/championshipEvolution.model';
import { DriverFilter, DriverOption } from '../driver-filter/driver-filter';

echarts.use([LineChart, GridComponent, TooltipComponent, LabelLayout, SVGRenderer]);

// Images plutôt qu'emojis : Windows n'affiche pas les drapeaux emoji
const FLAGS_URL = 'https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.3.2/flags/4x3';
const FONT = 'Orbitron, sans-serif';
/** Au-delà, les points de chaque manche surchargent le graphique. */
const MAX_DRIVERS_WITH_SYMBOLS = 6;
const TOOLTIP_ROWS_PER_COLUMN = 13;
const END_LABEL_HEIGHT = 12;

interface ColoredDriver extends DriverSeries {
  color: string;
}

@Component({
  selector: 'app-championship-chart',
  standalone: true,
  templateUrl: './championship-chart.html',
  styleUrl: './championship-chart.css',
  imports: [NgxEchartsDirective, PageHeader, DriverFilter, Loading],
  providers: [provideEchartsCore({ echarts })]
})
export class ChampionshipChart implements OnInit {
  private readonly driverService = inject(DriverService);
  private readonly seoService = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;

  readonly initOpts = { renderer: 'svg' as const };

  readonly isLoading = signal(true);
  readonly hasError = signal(false);
  /** Passe à true après l'hydratation : ECharts ne peut pas être rendu côté serveur. */
  readonly isBrowser = signal(false);

  readonly rounds = signal<EvolutionRound[]>([]);
  readonly drivers = signal<ColoredDriver[]>([]);
  /** Vide = tous les pilotes. */
  readonly selectedIds = signal<string[]>([]);

  readonly driverOptions = computed<DriverOption[]>(() =>
    this.drivers().map(d => ({ id: d.driverId, name: d.fullName, team: d.team, color: d.color }))
  );

  readonly chartOptions = computed(() => {
    const ids = this.selectedIds();
    const visible = ids.length ? this.drivers().filter(d => ids.includes(d.driverId)) : this.drivers();
    return this.buildOptions(this.rounds(), visible);
  });

  constructor() {
    afterNextRender(() => this.isBrowser.set(true));
  }

  ngOnInit() {
    this.load();
  }

  get years(): number[] {
    return this.driverService.years;
  }

  get selectedYear(): number {
    return this.driverService.selectedYear;
  }

  onYearChange(year: number) {
    this.driverService.setYear(year);
    this.load();
  }

  private load() {
    this.seoService.updateMeta(
      `Évolution du championnat F1 ${this.selectedYear}`,
      `Suivez manche par manche l'évolution des points des pilotes de Formule 1 pour la saison ${this.selectedYear}.`
    );
    this.isLoading.set(true);
    this.hasError.set(false);

    // Une réponse tardive ne doit pas écraser la saison choisie entre-temps
    this.request?.unsubscribe();
    this.request = this.driverService.getChampionshipEvolution()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.setData(data);
          this.isLoading.set(false);
        },
        error: () => {
          this.setData({ rounds: [], drivers: [] });
          this.hasError.set(true);
          this.isLoading.set(false);
        }
      });
  }

  private setData(data: ChampionshipEvolutionModel) {
    // Couleur fixée sur la liste complète : filtrer ne change pas la couleur d'un pilote
    const teamCounts = new Map<string, number>();
    const drivers = data.drivers.map(driver => {
      const index = teamCounts.get(driver.team_id) ?? 0;
      teamCounts.set(driver.team_id, index + 1);
      return { ...driver, color: getDriverColor(driver.team_id, index) };
    });

    this.rounds.set(data.rounds);
    this.drivers.set(drivers);
    this.selectedIds.update(ids => ids.filter(id => drivers.some(d => d.driverId === id)));
  }

  private buildOptions(rounds: EvolutionRound[], drivers: ColoredDriver[]): EChartsOption {
    const flags = Object.fromEntries(rounds.map(round => [
      `flag${round.round}`,
      {
        width: 28,
        height: 21,
        backgroundColor: { image: `${FLAGS_URL}/${getIsoFromGpName(round.name, round.country)}.svg` }
      }
    ]));
    // Du dernier au premier : les leaders sont dessinés au-dessus et les étiquettes s'empilent depuis le bas
    const series = [...drivers].reverse();
    let previousLabelY = Infinity;
    const showSymbol = drivers.length <= MAX_DRIVERS_WITH_SYMBOLS || rounds.length === 1;

    return {
      textStyle: { fontFamily: FONT },
      animationDuration: 600,
      grid: { left: 60, right: 80, top: 50, bottom: 75 },
      tooltip: {
        trigger: 'axis',
        confine: true,
        axisPointer: { type: 'line', lineStyle: { color: '#777' } },
        backgroundColor: 'rgba(17, 18, 21, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.15)',
        textStyle: { color: '#e6e6e6', fontSize: 11, fontFamily: FONT },
        formatter: params => {
          const index = (Array.isArray(params) ? params[0] : params).dataIndex;
          return this.buildTooltip(rounds[index], index, drivers);
        }
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: rounds.map(round => round.code),
        axisLine: { lineStyle: { color: '#555' } },
        axisTick: { show: false },
        axisLabel: {
          interval: 0,
          margin: 12,
          color: '#e6e6e6',
          fontSize: 14,
          lineHeight: 22,
          formatter: (code: string, index: number) => `{flag${rounds[index].round}|}\n${code}`,
          rich: flags
        }
      },
      yAxis: {
        type: 'value',
        name: 'Points',
        min: 0,
        minInterval: 1,
        nameTextStyle: { color: '#a0a0a0', align: 'right' },
        axisLabel: { color: '#a0a0a0', fontSize: 11 },
        splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.07)' } }
      },
      series: series.map(driver => ({
        id: driver.driverId,
        name: driver.fullName,
        type: 'line' as const,
        data: driver.points,
        color: driver.color,
        symbol: 'circle',
        symbolSize: 8,
        showSymbol,
        lineStyle: { width: 2 },
        emphasis: { focus: 'series' as const, lineStyle: { width: 2 } },
        blur: { lineStyle: { opacity: 0.15 } },
        endLabel: {
          show: true,
          distance: 10,
          formatter: `{dot|●} ${driver.code ?? driver.fullName}`,
          color: '#e6e6e6',
          fontSize: 11,
          fontFamily: FONT,
          rich: { dot: { color: driver.color, fontSize: 11 } }
        },
        // Ne remonte une étiquette que si elle chevauche la précédente (moveOverlap les décale toutes)
        labelLayout: ({ seriesIndex, labelRect }: { seriesIndex: number; labelRect: { y: number; height: number } }) => {
          const center = labelRect.y + labelRect.height / 2;
          previousLabelY = seriesIndex === 0 ? center : Math.min(center, previousLabelY - END_LABEL_HEIGHT);
          return { y: previousLabelY, verticalAlign: 'middle' as const };
        }
      }))
    };
  }

  private buildTooltip(round: EvolutionRound, index: number, drivers: ColoredDriver[]): string {
    const rows = drivers
      .filter(d => d.points[index] != null)
      .sort((a, b) => b.points[index]! - a.points[index]!)
      .map(d => `
        <div style="display:flex;align-items:center;gap:8px;line-height:1.7">
          <span style="width:9px;height:9px;border-radius:50%;background:${d.color}"></span>
          <span style="flex:1">${echarts.format.encodeHTML(d.fullName)}</span>
          <strong>${d.points[index]}</strong>
        </div>`);

    const gridRows = Math.min(rows.length, TOOLTIP_ROWS_PER_COLUMN);
    return `
      <div style="font-weight:700;margin-bottom:6px">${echarts.format.encodeHTML(round.name)}</div>
      <div style="display:grid;grid-auto-flow:column;grid-template-rows:repeat(${gridRows},auto);column-gap:20px">
        ${rows.join('')}
      </div>`;
  }
}
