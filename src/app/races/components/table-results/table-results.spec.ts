import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SessionResultTableComponent } from './table-results';

describe('SessionResultTableComponent', () => {
  let component: SessionResultTableComponent;
  let fixture: ComponentFixture<SessionResultTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SessionResultTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SessionResultTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
