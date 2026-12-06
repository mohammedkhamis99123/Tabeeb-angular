import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { GetCustomerPrescriptionsParams, PrescriptionDetailsDto } from '../../models/Patient-Prescriptions.model';
import { IGenericResponse } from 'src/app/common/models/IGenericReponse';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PatientPrescriptionsService {

private baseUrl = `${environment.ServerUrl}`;

  constructor(private http: HttpClient) {}

  getCustomerPrescriptions(params: GetCustomerPrescriptionsParams): Observable<IGenericResponse<PrescriptionDetailsDto[]>> {
    
    let httpParams = new HttpParams()
      .set('Page', (params.Page ?? 1).toString())
      .set('PageSize', (params.PageSize ?? 10).toString());

    if (params.SortBy) {
      httpParams = httpParams.set('SortBy', params.SortBy);
    }
    if (params.SortOrder) {
      httpParams = httpParams.set('SortOrder', params.SortOrder);
    }
    if (params.from) {
      httpParams = httpParams.set('From', params.from);
    }
    if (params.to) {
      httpParams = httpParams.set('To', params.to);
    }

return this.http.get<IGenericResponse<PrescriptionDetailsDto[]>>(`${this.baseUrl}/Patient/Prescriptions`, { params: httpParams });
}

GetPrescription(id:number){
  return this.http.get<any>(`${this.baseUrl}/Patient/Prescriptions/${id}`, );

}

}
