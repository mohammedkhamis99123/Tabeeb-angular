export interface QuickTag {
  id: string;
  label: string;
}

export interface PrescriptionRatingInfo {
  prescriptionCode: string;
  doctorName: string;
  clinicName: string;
  visitDate: string;
}

export interface SubmitPrescriptionRatingPayload {
  reservationId: string;
  rate: number;
  notes: string | null;
}