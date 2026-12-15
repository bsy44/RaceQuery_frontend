import { TestBed } from '@angular/core/testing';

import { RaceTableResult } from './race-table-result';

describe('RaceTableResult', () => {
  it('affiche chaque Grand Prix avec son résultat, ou un tiret', () => {
    const fixture = TestBed.createComponent(RaceTableResult);
    fixture.componentInstance.seasonResult = {
      driver: ['LEC'],
      gps: ['Italian Grand Prix', 'Barcelona Grand Prix', 'Dutch Grand Prix'],
      results: { LEC: { 'Italian Grand Prix': 1, 'Barcelona Grand Prix': 'DNF', 'Dutch Grand Prix': null } }
    };
    fixture.detectChanges();

    const races: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.race'));
    expect(races.map(r => r.querySelector('.gp-name')?.textContent)).toEqual(['Italian', 'Barcelona', 'Dutch']);
    expect(races.map(r => r.querySelector('.result')?.textContent)).toEqual(['1', 'DNF', '-']);
    expect(races[1].querySelector('.fi-es')).toBeTruthy();
  });
});
