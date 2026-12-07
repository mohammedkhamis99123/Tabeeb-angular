import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { IGenericResponse } from 'src/app/common/models/IGenericReponse';
import { ReservationStatus } from 'src/app/common/enums/ReservationStatus.enum';
import { GetCustomerReservationsParams, ReservationDto } from '../models/Patient-Reservations.model';

// عدّل القيم لتطابق Tabeeb.Domain.Enums.ReservationStatus في الـ Backend



@Injectable({
  providedIn: 'root'
})
export class PatientReservationsService {
  // عدّل المسار حسب الـ Controller في الـ API لديك
  private baseUrl = `${environment.ServerUrl}Patient`;

  constructor(private http: HttpClient) {}

  getCustomerReservations(params: GetCustomerReservationsParams): Observable<IGenericResponse<ReservationDto[]>> {
    let httpParams = new HttpParams()
      .set('Page', (params.Page ?? 1).toString())
      .set('PageSize', (params.PageSize ?? 10).toString());

    if (params.SortBy) {
      httpParams = httpParams.set('SortBy', params.SortBy);
    }
    if (params.SortOrder) {
      httpParams = httpParams.set('SortOrder', params.SortOrder);
    }
    if (params.SearchTerm && params.SearchTerm.trim() !== '') {
      httpParams = httpParams.set('SearchTerm', params.SearchTerm.trim());
    }
    if (params.reservationStatus !== null && params.reservationStatus !== undefined) {
      httpParams = httpParams.set('ReservationStatus', params.reservationStatus.toString());
    }
    if (params.from) {
      httpParams = httpParams.set('From', params.from);
    }
    if (params.to) {
      httpParams = httpParams.set('To', params.to);
    }

    return this.http.get<IGenericResponse<ReservationDto[]>>(`${this.baseUrl}/Reservations`, { params: httpParams });
  }

  cancelReservation(reservationId: number): Observable<any> {

    return this.http.post(`${environment.ServerUrl}Reservation/Cancel`, {ReservationId:reservationId});
  }

    ShowReservationInvoice(reservationId: number): Observable<any> {
    return this.http.get(`${environment.ServerUrl}Reservation/GetInvoiceFile/${reservationId}`);
  }
}