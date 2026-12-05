import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { ProfileService } from './services/profile.service';
import { PatientProfile } from './models/PatientProfile.model';

@Component({
  selector: 'app-patient-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class PatientProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private profileServ = inject(ProfileService);
  private translate = inject(TranslateService);

  private readonly saudiPhoneRegex = /^(?:\+?9665|05|5)[0-9]{8}$/;
  private readonly saudiIdentityRegex = /^[12][0-9]{9}$/;
private readonly arabicOnlyRegex = /^[\u0600-\u06FF\s]+$/;
private readonly englishOnlyRegex = /^[a-zA-Z\s]+$/;
  isLoading = false;
  isSaving = false;
  isEditing = false;

  profileForm: FormGroup = this.fb.group({
arName: [
    '',
    [
      Validators.required,
      Validators.pattern(this.arabicOnlyRegex),
      Validators.maxLength(150)
    ]
  ],
  enName: [
    '',
    [
      Validators.required,
      Validators.pattern(this.englishOnlyRegex),
      Validators.maxLength(150)
    ]
  ],
    phoneNumber: ['', [Validators.required, Validators.pattern(this.saudiPhoneRegex)]],
    identityNumber: ['', [Validators.required, Validators.pattern(this.saudiIdentityRegex)]],
    email: ['', [Validators.required, Validators.email]],
    address: ['', [Validators.required, Validators.pattern(/\S+/), Validators.maxLength(250)]]
  });

  ngOnInit(): void {
    this.loadProfile();
    //this.profileForm.disable();
  }

  loadProfile(): void {
    this.isLoading = true;

    this.profileServ.getProfile().subscribe({
      next: (res: any) => {
        this.isLoading = false;
        const data = res?.data ?? res ?? {};

        this.profileForm.patchValue({
          arName: data.arName ?? data.ArName ?? '',
          enName: data.enName ?? data.EnName ?? '',
          phoneNumber: data.phoneNumber ?? data.PhoneNumber ?? '',
          identityNumber: data.identityNumber ?? data.IdentityNumber ?? '',
          email: data.email ?? data.Email ?? '',
          address: data.address ?? data.Address ?? ''
        });
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  enableEdit(): void {
    this.isEditing = true;
    this.profileForm.enable();
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.profileForm.disable();
    this.loadProfile();
  }

  hasError(controlName: string, errorName?: string): boolean {
    const control = this.profileForm.get(controlName);
    if (!control || !(control.dirty || control.touched)) {
      return false;
    }
    return errorName ? control.hasError(errorName) : control.invalid;
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const raw = this.profileForm.getRawValue();

    const payload: PatientProfile = {
      arName: (raw.arName ?? '').trim(),
      enName: (raw.enName ?? '').trim(),
      phoneNumber: (raw.phoneNumber ?? '').trim(),
      identityNumber: (raw.identityNumber ?? '').trim(),
      email: (raw.email ?? '').trim(),
      address: (raw.address ?? '').trim()
    };

    this.profileServ.updateProfile(payload).subscribe({
      next: () => {
        this.isSaving = false;
        this.isEditing = false;
        //this.profileForm.disable();

        Swal.fire({
          icon: 'success',
          title: this.translate.instant('PATIENT_PROFILE.UPDATED_SUCCESS')
        });
      },
      error: () => {
        this.isSaving = false;
      }
    });
  }
}