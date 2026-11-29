import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaymentVerificationResponse } from '../payment-callback.component';
import { environment } from 'src/environments/environment.prod';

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
