import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClinicProfileComponent } from './clinic-profile/clinic-profile.component';
import { TabeebProfileComponent } from './tabeeb-profile/tabeeb-profile.component';
import { PaymentCallbackComponent } from './payment-callback/payment-callback.component';
import { PrescriptionRatingComponent } from './evaluation/evaluation.component';
import { ReservationInvoiceViewerComponent } from './reservation-invoice-viewer/reservation-invoice-viewer.component';

const routes: Routes = [

  {
    path:"Tabeeb",
    component:TabeebProfileComponent
  },
  {path:'Clinic/:id',
    component:ClinicProfileComponent
  },

  {
    path:"PaymentCallback",
    component:PaymentCallbackComponent
  }
,
{
  path:"Evaluation/:id",
  component:PrescriptionRatingComponent
},
{
  path:"ReservationInvoiceViewer/:id",
  component:ReservationInvoiceViewerComponent
}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProfileRoutingModule { }
