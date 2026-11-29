import { ChangeDetectorRef, Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment.prod';
import { PaymentCallbackService } from './services/payment-callback.service';
import { NgxCustomModalComponent } from 'ngx-custom-modal';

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
  invoicePDF:any

  customerReference?: string;
}

@Component({
  selector: 'app-payment-callback',

  templateUrl: './payment-callback.component.html',
})
export class PaymentCallbackComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly  serv=inject(PaymentCallbackService)
  private readonly cdr=inject(ChangeDetectorRef)

  state = signal<PaymentViewState>('loading');
  errorMessage = signal<string>('لم تكتمل عملية الدفع أو تم إلغاؤها.');
  paymentDetails = signal<PaymentVerificationResponse | null>(null);
  pdfBlobUrl: any;
  isLoading!: boolean;
  @ViewChild('invoiceModal') invoiceModal!: NgxCustomModalComponent; // الـ Custom Modal بتاعكم
  pdfData!: Uint8Array;
  showPdfViewer!: boolean;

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
    // عدّل الرابط حسب الـ Environment عندك
    this.serv.verifyPayment(paymentId)
      
      .subscribe({
        next: (res:any) => {
          this.paymentDetails.set(res.data);
          if (res.data.invoiceStatus=="Paid") {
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
    this.openInvoiceModal(this.paymentDetails()?.invoicePDF)
  }

  retryPayment(): void {
    // توجيه المستخدم لصفحة الفواتير أو إعادة المحاولة
    this.router.navigate(['/billing']);
  }

    onModalClose() {
    if (this.pdfBlobUrl) {
      URL.revokeObjectURL(this.pdfBlobUrl);
      this.pdfBlobUrl = null;
    }
  }

  openInvoiceModal(invoicebytes:any) {
    this.isLoading = true;
    this.pdfBlobUrl = null;

    // فتح المودال بتاعكم
    if (this.invoiceModal) {
      this.invoiceModal.open();
    }

   
        this.isLoading = false;
   

      const binary = atob(invoicebytes);
      const bytes = new Uint8Array(binary.length);

      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      this.pdfData = bytes;
      this.isLoading = false;
      
      this.cdr.detectChanges();

      requestAnimationFrame(() => {
        this.showPdfViewer = true;
        //this.restorePageDirection()
        this.cdr.detectChanges();
        
      })
   
  }
}