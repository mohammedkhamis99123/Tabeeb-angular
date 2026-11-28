import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment.prod';

export type PaymentViewState = 'loading' | 'success' | 'failed';

export interface PaymentVerificationResponse {
  isPaid: boolean;
  message?: string;
  invoiceId?: string;
  transactionId?: string;
  amount?: number;
  currency?: string;
  paymentMethod?: string;
  paidAt?: string;
  invoiceStatus:string,

  customerReference?: string;
}

@Component({
  selector: 'app-payment-callback',

  templateUrl: './payment-callback.component.html',
})
export class PaymentCallbackComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);

  state = signal<PaymentViewState>('loading');
  errorMessage = signal<string>('لم تكتمل عملية الدفع أو تم إلغاؤها.');
  paymentDetails = signal<PaymentVerificationResponse | null>(null);

  ngOnInit(): void {
    const paymentId = this.route.snapshot.queryParamMap.get('paymentId');
    const statusHint = this.route.snapshot.queryParamMap.get('status');

    if (!paymentId) {
      this.state.set('failed');
      this.errorMessage.set(
        statusHint === 'failed'
          ? 'تم إلغاء عملية الدفع أو تعذر إتمامها من بوابة الدفع.'
          : 'رابط التحقق غير مكتمل، رقم العملية مفقود.'
      );
      return;
    }

    this.verifyPayment(paymentId);
  }

  verifyPayment(paymentId: string): void {
    this.state.set('loading');
alert(paymentId)
    // عدّل الرابط حسب الـ Environment عندك
    this.http
      .get<PaymentVerificationResponse>(`${environment.ServerUrl}/Profile/VerifyPayment/${paymentId} `)
      .subscribe({
        next: (res) => {
          this.paymentDetails.set(res);
          if (res.invoiceStatus=="Paid") {
            this.state.set('success');
          } else {
            this.state.set('failed');
            this.errorMessage.set(
              res.message || 'لم يتم تأكيد الدفع من مزود الخدمة.'
            );
          }
        },
        error: (err) => {
          this.state.set('failed');
          this.errorMessage.set(
            err?.error?.message ||
              'حدث خطأ أثناء التحقق من حالة الفاتورة، يرجى التواصل مع الدعم الفني.'
          );
        },
      });
  }

  printReceipt(): void {
    window.print();
  }

  retryPayment(): void {
    // توجيه المستخدم لصفحة الفواتير أو إعادة المحاولة
    this.router.navigate(['/billing']);
  }
}