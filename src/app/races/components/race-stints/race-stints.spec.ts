import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RaceStints } from './race-stints';

describe('RaceStints', () => {
  let fixture: ComponentFixture<RaceStints>;

  const driver = (last_name: string, stints: { compound: string; start: number; end: number }[]) =>
    ({ DriverNumber: last_name, last_name, teamColor: 'FF8000', stints }) as RaceResultModel;

  beforeEach(() => {
    fixture = TestBed.createComponent(RaceStints);
  });

  it('affiche les arrêts, le pneu de départ et cale les relais sur le plus grand nombre de tours', () => {
    fixture.componentRef.setInput('results', [
      driver('Piastri', [
        { compound: 'MEDIUM', start: 1, end: 18 },
        { compound: 'HARD', start: 19, end: 70 },
      ]),
      driver('Sargeant', [{ compound: 'SOFT', start: 1, end: 35 }]),
      driver('Absent', []),
    ]);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelectorAll('.stint-row').length).toBe(2);
    expect(el.querySelector('.stop')?.textContent).toBe('18');
    expect(el.querySelector<HTMLElement>('.segment.hard')?.style.left).toBe('25.7143%');
    expect(el.querySelector('.visually-hidden')?.textContent)
      .toBe('Piastri : départ en Medium, arrêts au tour 18 en Hard, 70 tours.');
    expect([...el.querySelectorAll('.legend li')].map(li => li.textContent?.trim())).toEqual(['SSoft', 'MMedium', 'HHard']);
  });

  it("n'affiche rien hors course", () => {
    fixture.componentRef.setInput('results', [driver('Norris', [])]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.stints-card')).toBeNull();
  });
});
