import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReservationInvoiceViewerComponent } from './reservation-invoice-viewer.component';

describe('ReservationInvoiceViewerComponent', () => {
  let component: ReservationInvoiceViewerComponent;
  let fixture: ComponentFixture<ReservationInvoiceViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationInvoiceViewerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReservationInvoiceViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
