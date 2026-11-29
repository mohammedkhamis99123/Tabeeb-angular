import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment.prod';
import { PaymentVerificationResponse } from '../models/PaymentVerificationResponse.model';

@Injectable({
  providedIn: 'root'
})
export class PaymentCallbackService {

  constructor(private http:HttpClient) { }

  verifyPayment(paymentId:string):Observable<PaymentVerificationResponse>{
 return this.http
      .get<PaymentVerificationResponse>(`${environment.ServerUrl}/Profile/VerifyPayment/${paymentId} `);
  }
}
