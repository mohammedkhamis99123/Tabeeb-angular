import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProfileRoutingModule } from './profile-routing.module';
import { TabeebProfileComponent } from './tabeeb-profile/tabeeb-profile.component';
import { ClinicProfileComponent } from './clinic-profile/clinic-profile.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FullCalendarModule } from '@fullcalendar/angular';

import { TranslateModule } from '@ngx-translate/core';
import { PaymentCallbackComponent } from './payment-callback/payment-callback.component';
import { NgxExtendedPdfViewerComponent, NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { NgxCustomModalComponent } from 'ngx-custom-modal';
import { PrescriptionRatingComponent } from './evaluation/evaluation.component';
import { ReservationInvoiceViewerComponent } from './reservation-invoice-viewer/reservation-invoice-viewer.component';


@NgModule({
  declarations: [TabeebProfileComponent,ClinicProfileComponent,PaymentCallbackComponent,PrescriptionRatingComponent,ReservationInvoiceViewerComponent],
  imports: [
    CommonModule,
    ProfileRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    FullCalendarModule,
    TranslateModule,
    NgxExtendedPdfViewerModule,
    NgxCustomModalComponent
  ]
})
export class ProfileModule { }
