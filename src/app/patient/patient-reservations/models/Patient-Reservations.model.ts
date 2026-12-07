import { ReservationStatus } from "src/app/common/enums/ReservationStatus.enum";
import { IGetGeneric } from "src/app/common/models/IGenericGet";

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



export interface GetCustomerReservationsParams extends IGetGeneric {

  reservationStatus?: number | null;
  from?: string | null; // yyyy-MM-dd
  to?: string | null;   // yyyy-MM-dd
}