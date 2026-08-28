import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Reservation,
  CreateReservationRequest,
  ReservationStatus,
} from '../models/reservation.model';
import { API_URL } from '../constants/api.constants';

@Injectable({
  providedIn: 'root',
})
export class ReservationService {
  private http = inject(HttpClient);

  createReservation(
    reservation: CreateReservationRequest,
  ): Observable<Reservation> {
    return this.http.post<Reservation>(`${API_URL}/reservation`, reservation);
  }

  getReservationHistory(): Observable<Reservation[]> {
    // return this.http.get<Reservation[]>(`${API_URL}/reservation/history`);
    // Mock data for testing
    return new Observable(subscriber => {
      subscriber.next([
        {
          id: '1',
          userId: 'user1',
          hotelId: 'Hotel Paradiso',
          roomIds: ['101', '102'],
          startDate: '2026-09-01',
          endDate: '2026-09-05',
          status: ReservationStatus.BUSY,
          baseCost: 1000,
          discountAmount: 100,
          totalCost: 900
        },
        {
          id: '2',
          userId: 'user1',
          hotelId: 'Hotel Oceano',
          roomIds: ['201'],
          startDate: '2026-08-10',
          endDate: '2026-08-15',
          status: ReservationStatus.CANCELLED,
          baseCost: 500,
          discountAmount: 0,
          totalCost: 500
        }
      ] as Reservation[]);
      subscriber.complete();
    });
  }

  cancelReservation(id: string): Observable<void> {
    return this.http.patch<void>(`${API_URL}/reservation/cancel/${id}`, {});
  }
}
