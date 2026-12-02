export interface ReservationInvoiceDto {
  reservationId: number;
  clinicName: string;
  customerName: string;
  customerAge?: number | null;
  customerPhone?: string | null;
  creatorName?: string | null;
  doctorName?: string | null;
  date: string; // DateOnly -> "YYYY-MM-DD"
  time: string; // StartAt
  amount: number;         // TotalBeforeDiscount
  dicountAmount: number;  // TotalBeforeDiscount - TotalAfterDiscount
  paidAmount: number;     // TotalAfterDiscount
  remainAmount: number;   // 0
  type?: string | number;
  clinicLogo?: string | null;
}