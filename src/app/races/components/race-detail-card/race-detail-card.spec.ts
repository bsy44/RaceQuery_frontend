import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';

import { RaceDetailCard } from './race-detail-card';

registerLocaleData(localeFr);

describe('RaceCard', () => {
  let component: RaceDetailCard;
  let fixture: ComponentFixture<RaceDetailCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RaceDetailCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RaceDetailCard);
    component = fixture.componentInstance;
    component.sessionName = 'Race';
    component.sessionDate = '2026-09-06 13:00:00';
    component.ind = 0;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche la session à l\'heure locale du visiteur', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Course');
    expect(text).toContain('sept.');
    const heure = new Date('2026-09-06T13:00:00Z').toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' });
    expect(text).toContain(heure);
  });
});
