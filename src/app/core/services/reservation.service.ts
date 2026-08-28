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
    return this.http.get<Reservation[]>(`${API_URL}/reservation/history`);
  }

  cancelReservation(id: string): Observable<void> {
    return this.http.patch<void>(`${API_URL}/reservation/cancel/${id}`, {});
  }
}
