import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DriverHero } from './driver-hero';
import { DRIVER, STATS } from '../../../testing/test-data';

describe('DriverHero', () => {
  let component: DriverHero;
  let fixture: ComponentFixture<DriverHero>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DriverHero]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DriverHero);
    component = fixture.componentInstance;
    component.season = 2026;
    component.driver = { ...STATS, Driver: DRIVER };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('affiche l\'identité du pilote', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Charles Leclerc');
    expect(text).toContain('Ferrari');
    expect(text).toContain('16/10/1997');
  });
});
