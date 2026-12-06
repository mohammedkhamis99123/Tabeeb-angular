import { TestBed } from '@angular/core/testing';

import { PatientReservationsService } from './patient-reservations.service';

describe('PatientReservationsService', () => {
  let service: PatientReservationsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PatientReservationsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
