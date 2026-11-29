export interface DailyOfferDto {
  date: string; // "2026-11-30"
  originalPrice: number;
  finalPrice: number;
  discountPercentage: number;
  discountLabel?: string | null;
}

export interface BookingDay {
  date: Date;
  dateKey: string;
  dayName: string;
  dayNumber: number;
  monthName: string;
  originalPrice: number;
  finalPrice: number;
  discountPercentage: number;
  hasDiscount: boolean;
  discountLabel?: string;
}