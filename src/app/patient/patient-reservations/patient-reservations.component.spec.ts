import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientReservationsComponent } from './patient-reservations.component';

describe('PatientReservationsComponent', () => {
  let component: PatientReservationsComponent;
  let fixture: ComponentFixture<PatientReservationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientReservationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PatientReservationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
