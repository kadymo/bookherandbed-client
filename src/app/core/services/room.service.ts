import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room } from '../models/room.model';
import { API_URL } from '../constants/api.constants';

@Injectable({
  providedIn: 'root',
})
export class RoomService {
  private http = inject(HttpClient);

  getRoomsByHotelId(
    hotelId: string,
    checkIn?: string,
    checkOut?: string,
  ): Observable<Room[]> {
    let params = new HttpParams().set('hotelId', hotelId);
    if (checkIn) params = params.set('checkIn', checkIn);
    if (checkOut) params = params.set('checkOut', checkOut);

    return this.http.get<Room[]>(`${API_URL}/room`, { params });
  }
}
