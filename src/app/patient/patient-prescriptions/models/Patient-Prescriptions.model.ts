import { IGetGeneric } from "src/app/common/models/IGenericGet";

export interface PrescriptionMedicineItemDto {
  name: string;
  dose?: string | null;
  notes?: string | null;
}

export interface PrescriptionDetailsDto {
  id: number;
  reservationId: number;
  date: string;
  diagnosis?: string | null;
  notes?: string | null;
  medicinesCount: number;
  medicines: PrescriptionMedicineItemDto[];
}



export interface GetCustomerPrescriptionsParams extends IGetGeneric {

  from?: string | null; // yyyy-MM-dd
  to?: string | null;   // yyyy-MM-dd
}