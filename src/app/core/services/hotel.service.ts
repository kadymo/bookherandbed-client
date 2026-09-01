import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FilterHotelParams, Hotel } from '../models/hotel.model';
import { API_URL } from '../constants/api.constants';

@Injectable({
  providedIn: 'root',
})
export class HotelService {
  private apiUrl = `${API_URL}/hotels`;

  constructor(private http: HttpClient) {}

  getHotels(params?: FilterHotelParams): Observable<Hotel[]> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach((key) => {
        const val = params[key as keyof FilterHotelParams];
        if (val !== undefined && val !== null && val !== '') {
          httpParams = httpParams.set(key, val.toString());
        }
      });
    }
    return this.http.get<Hotel[]>(this.apiUrl, { params: httpParams });
  }

  getHotelById(id: string): Observable<Hotel> {
    return this.http.get<Hotel>(`${this.apiUrl}/${id}`);
  }
}
