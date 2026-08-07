import { PromotionType } from './promotion.model';

export enum ReservationStatus {
  FREE = 'FREE',
  BUSY = 'BUSY',
  CANCELLED = 'CANCELLED',
}

export interface AppliedPromotionSnapshot {
  promotionId: string;
  name: string;
  type: PromotionType | string;
  discountValue: number;
}

export interface Reservation {
  id: string;
  userId: string;
  hotelId: string;
  roomIds: string[];
  startDate: string;
  endDate: string;
  status: ReservationStatus;
  baseCost: number;
  discountAmount: number;
  totalCost: number;
  adultCount?: string;
  childCount?: string;
  appliedPromotion?: AppliedPromotionSnapshot | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateReservationRequest {
  userId: string;
  hotelId: string;
  roomIds: string[];
  startDate: string;
  endDate: string;
  status?: ReservationStatus;
  baseCost: number;
  adultCount?: string;
  childCount?: string;
  childrenUnder5Count?: number;
  promotionId?: string;
}
