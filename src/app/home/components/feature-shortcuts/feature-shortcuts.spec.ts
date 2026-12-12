import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeatureShortcuts } from './feature-shortcuts';

describe('ChampionshipEvo', () => {
  let component: FeatureShortcuts;
  let fixture: ComponentFixture<FeatureShortcuts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeatureShortcuts]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FeatureShortcuts);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
