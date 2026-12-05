import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PatientProfile } from '../models/PatientProfile.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
private http = inject(HttpClient);
  private baseUrl = `${environment.ServerUrl}Patient`; // عدّل المسار حسب الـ Controller عندك

  getProfile(): Observable<any> {
    return this.http.get(`${this.baseUrl}`);
  }

  updateProfile(payload: PatientProfile): Observable<any> {
    return this.http.put(`${this.baseUrl}`, payload);
  }
}
