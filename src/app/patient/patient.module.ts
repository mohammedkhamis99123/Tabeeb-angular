import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PatientRoutingModule } from './patient-routing.module';
import { ProfileModule } from '../profile/profile.module';
import { PatientProfileComponent } from './profile/profile.component';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PatientPrescriptionsComponent } from './patient-prescriptions/patient-prescriptions.component';
import { DataTableModule } from '@bhplugin/ng-datatable';
import { NgxCustomModalComponent } from 'ngx-custom-modal';
import { RowActionsMenuComponent } from '../common/layouts/row-actions-menu/row-actions-menu.component';
import {  NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { PatientReservationsComponent } from './patient-reservations/patient-reservations.component';


@NgModule({
  declarations: [PatientProfileComponent,PatientPrescriptionsComponent,PatientReservationsComponent],
  imports: [
    CommonModule,
    PatientRoutingModule,
    TranslateModule,
    ReactiveFormsModule,
    FormsModule,
    DataTableModule,
    NgxCustomModalComponent,
    RowActionsMenuComponent,
    NgxExtendedPdfViewerModule
  ]
})
export class PatientModule { }
