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