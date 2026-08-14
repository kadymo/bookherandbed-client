import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room } from '../models/room.model';
import { API_URL } from '../constants/api.constants';

@Injectable({
  providedIn: 'root',
})
export class RoomService {
  private http = inject(HttpClient);

  getRoomsByHotelId(hotelId: string): Observable<Room[]> {
    return this.http.get<Room[]>(`${API_URL}/room?hotelId=${hotelId}`);
  }
}
