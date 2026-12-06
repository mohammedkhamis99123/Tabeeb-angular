import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

// عدّل القيم لتطابق Tabeeb.Domain.Enums.ReservationStatus في الـ Backend
export enum ReservationStatus {
  Pending = 1,
  Confirmed = 2,
  Completed = 3,
  Canceled = 4
}

export interface ReservationDto {
  reservationId: number;
  clinicName?: string | null;
  doctorName?: string | null;
  date: string; // DateOnly -> "yyyy-MM-dd"
  startTime?: string | null;
  endTime?: string | null;
  status: ReservationStatus | number;
  paymentStatus?: number | string | null;
  amount: number;
  dicountAmount: number;
  reservationSource?: number | string | null;
  canBeCancelled: boolean;
}

export interface PaginatedList<T> {
  items: T[];
  pageNumber: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface GetCustomerReservationsParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: string; // 'asc' | 'desc'
  searchTerm?: string | null;
  reservationStatus?: number | null;
  from?: string | null; // yyyy-MM-dd
  to?: string | null;   // yyyy-MM-dd
}

@Injectable({
  providedIn: 'root'
})
export class PatientReservationsService {
  // عدّل المسار حسب الـ Controller في الـ API لديك
  private baseUrl = `${environment.ServerUrl}Patient`;

  constructor(private http: HttpClient) {}

  getCustomerReservations(params: GetCustomerReservationsParams): Observable<PaginatedList<ReservationDto>> {
    let httpParams = new HttpParams()
      .set('Page', (params.page ?? 1).toString())
      .set('PageSize', (params.pageSize ?? 10).toString());

    if (params.sortBy) {
      httpParams = httpParams.set('SortBy', params.sortBy);
    }
    if (params.sortOrder) {
      httpParams = httpParams.set('SortOrder', params.sortOrder);
    }
    if (params.searchTerm && params.searchTerm.trim() !== '') {
      httpParams = httpParams.set('SearchTerm', params.searchTerm.trim());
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

    return this.http.get<PaginatedList<ReservationDto>>(`${this.baseUrl}/Reservations`, { params: httpParams });
  }

  cancelReservation(reservationId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/${reservationId}/cancel`, {});
  }
}