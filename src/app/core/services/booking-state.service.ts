import { Injectable, signal } from '@angular/core';
import { Hotel } from '../models/hotel.model';
import { Room } from '../models/room.model';

import { AppliedPromotionSnapshot } from '../models/reservation.model';

export interface GuestInfo {
  fullName: string;
  email: string;
  phone: string;
  cpf: string;
  paymentMethod: string;
}

export interface BookingDetails {
  hotel: Hotel;
  selectedRooms: Room[];
  checkIn: string;
  checkOut: string;
  adults: number;
  childrenUnder5Count: number;
  children?: number;
  nights: number;
  baseCost: number;
  discountAmount: number;
  totalPrice: number;
  appliedPromotion?: AppliedPromotionSnapshot | null;
  guestInfo?: GuestInfo;
}

const STORAGE_KEY = 'booking_draft';

@Injectable({
  providedIn: 'root',
})
export class BookingStateService {
  private bookingDetails = signal<BookingDetails | null>(
    this.loadFromStorage(),
  );

  setBookingDetails(details: BookingDetails): void {
    this.bookingDetails.set(details);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(details));
    } catch (e) {
      console.error('Error saving booking state to sessionStorage', e);
    }
  }

  getBookingDetails(): BookingDetails | null {
    return this.bookingDetails();
  }

  clearBookingDetails(): void {
    this.bookingDetails.set(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error('Error removing booking state from sessionStorage', e);
    }
  }

  private loadFromStorage(): BookingDetails | null {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as BookingDetails) : null;
    } catch {
      return null;
    }
  }
}
