import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PatientProfileComponent } from './profile/profile.component';
import { PatientPrescriptionsComponent } from './patient-prescriptions/patient-prescriptions.component';
import { PatientReservationsComponent } from './patient-reservations/patient-reservations.component';

const routes: Routes = [
{
  path:"Profile",
  component:PatientProfileComponent
},
{
  path:"Prescriptions",
  component:PatientPrescriptionsComponent
},
{
  path:"Reservations",
  component:PatientReservationsComponent
}

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PatientRoutingModule { }
