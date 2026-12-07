import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { SubmitPrescriptionRatingPayload } from '../models/SubmitPrescriptionRatingPayload.model';

@Injectable({
  providedIn: 'root'
})
export class EvaluationService {

  constructor(private http:HttpClient) { }
  
  SaveRating(payload:SubmitPrescriptionRatingPayload){
       return  this.http
      .post<any>(`${environment.ServerUrl}/Evaluation`, payload)

  }
}
