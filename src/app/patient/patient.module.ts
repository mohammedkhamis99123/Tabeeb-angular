import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PatientRoutingModule } from './patient-routing.module';
import { ProfileModule } from '../profile/profile.module';
import { PatientProfileComponent } from './profile/profile.component';
import { TranslateModule } from '@ngx-translate/core';
import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [PatientProfileComponent],
  imports: [
    CommonModule,
    PatientRoutingModule,
    TranslateModule,
    ReactiveFormsModule
  ]
})
export class PatientModule { }
