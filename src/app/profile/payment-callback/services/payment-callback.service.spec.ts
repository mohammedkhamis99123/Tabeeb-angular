import { TestBed } from '@angular/core/testing';

import { PaymentCallbackService } from './payment-callback.service';

describe('PaymentCallbackService', () => {
  let service: PaymentCallbackService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PaymentCallbackService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
