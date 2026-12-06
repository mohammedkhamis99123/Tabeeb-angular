import { TestBed } from '@angular/core/testing';

import { PatientPrescriptionsService } from './patient-prescriptions.service';

describe('PatientPrescriptionsService', () => {
  let service: PatientPrescriptionsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PatientPrescriptionsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
