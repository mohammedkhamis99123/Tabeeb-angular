import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { AddPrescriptionPayload, CreatePatientVitalPayload } from '../models/BookingForm.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  constructor(private http:HttpClient) {

   }

   getDoctors(){
    return this.http.get(`${environment.ServerUrl}/Reservation`)
   }

     GetReservationsTable(payload:any){
    return this.http.post(`${environment.ServerUrl}/Reservation`,payload)
   }

   CreateVital(payload:CreatePatientVitalPayload){
       return this.http.post(`${environment.ServerUrl}/PatientVital`,payload)

   }
    GetVital(id:number){
      return this.http.get(`${environment.ServerUrl}/PatientVital/${id}`)

   }

  CreatePrescription(payload:AddPrescriptionPayload){
      return this.http.post(`${environment.ServerUrl}/Prescription`,payload)

  }
  GetPrescription(id: number): Observable<any> {
  return this.http.get(`${environment.ServerUrl}/Prescription/${id}`);
}

UpdatePrescription(payload: any): Observable<any> {
  return this.http.put(`${environment.ServerUrl}/Prescription`, payload);
}
}
