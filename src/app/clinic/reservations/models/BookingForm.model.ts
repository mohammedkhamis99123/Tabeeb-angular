import { ReservationStatus } from "src/app/common/enums/ReservationStatus.enum";

export interface Appointment {
  id: number;
  startTime: string;
  customerName: string;
  customerPhone: string;
  patientImage?: string;
  serviceName: string;
  status: ReservationStatus;
  amount: number;
  notes?: string;
  medicalFile:number|null,
  patientVitalId:number|null,
  prescriptionId:number|null
}

export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  image: string;
  startTime: string | null;
  endTime: string | null;
  sessionDuration: number;
  bookedSlots?: Appointment[];
  reservationsCount: number;
}
export interface NewBookingFormModel {
  doctorId: number;
  date: string;
  customerId:number|null
  startTime: string;
  patientName: string;
  patientPhone: string;
  serviceId?: number | null;
  serviceName: string;
  price: number;
  notes: string;
}

export interface AvailableSlotPayload {
  doctor: Doctor;
  date: string;
  startTime: string;
}

export interface CreatePatientVitalPayload {
  reservationId: number;
  temperature: number | null;
  systolicBP: number | null;
  diastolicBP: number | null;
  heartRate: number | null;
  oxygenSaturation: number | null;
  bloodSugar: number | null;
  weight: number | null;
  height: number | null;
  bmi: number | null;
  notes: string | null;
}

export interface MedicineItemPayload {
  name: string;
  dose: string;
  notes: string;
}

export interface AddPrescriptionPayload {
  reservationId: number;
  diagnosis: string;
  notes: string;
  medicines: MedicineItemPayload[];
}
export interface CalendarEventInfo {
  reservationId: number;
  patientName?: string;
  doctorName?: string;
  date?: string;
  time?: string;
}