import { Injectable, signal } from '@angular/core';
import { Hotel } from '../models/hotel.model';
import { Room } from '../models/room.model';

export interface BookingDetails {
  hotel: Hotel;
  selectedRooms: Room[];
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  nights: number;
  totalPrice: number;
}

@Injectable({
  providedIn: 'root'
})
export class BookingStateService {
  private bookingDetails = signal<BookingDetails | null>(null);

  setBookingDetails(details: BookingDetails): void {
    this.bookingDetails.set(details);
  }

  getBookingDetails(): BookingDetails | null {
    return this.bookingDetails();
  }

  clearBookingDetails(): void {
    this.bookingDetails.set(null);
  }
}
