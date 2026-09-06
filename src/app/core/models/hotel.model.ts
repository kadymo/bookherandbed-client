import { Promotion } from './promotion.model';
import { ActiveHoliday } from './holiday.model';

export interface LocationPoint {
  type: 'Point';
  coordinates: number[];
}

export interface Hotel {
  id: string;
  name: string;
  description: string;
  zipCode: string;
  city: string;
  state: string;
  country: string;
  location?: LocationPoint;
  amenities?: string[];
  images?: string[];
  activePromotions?: Promotion[];
  activeHolidays?: ActiveHoliday[];
}

export interface FilterHotelParams {
  checkIn?: string;
  checkOut?: string;
  minPrice?: number;
  maxPrice?: number;
  city?: string;
  country?: string;
  guests?: number;
  adults?: number;
  children?: number;
  name?: string;
}
