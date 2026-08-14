export enum RoomType {
  SIMPLE_1_BED = 'ONE_SIMPLE_BED',
  SIMPLE_2_BED = 'TWO_SIMPLE_BED',
  SIMPLE_3_BED = 'THREE_SIMPLE_BED',
  SUITE_1_BED = 'ONE_SUITE_BED',
  SUITE_1_BED_PLUS_ONE = 'ONE_SUITE_BED_ONE_SIMPLE_BED',
}

export interface Room {
  id: string;
  hotelId: string;
  name: string;
  description?: string;
  type: RoomType;
  adultCapacity: number;
  childcapacity: number;
  pricePerNight: number;
  amenities?: string[];
  images?: string[];
  createdAt?: string;
  updatedAt?: string;
}
