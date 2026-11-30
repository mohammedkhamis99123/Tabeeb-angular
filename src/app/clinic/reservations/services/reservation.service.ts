import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';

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
}
