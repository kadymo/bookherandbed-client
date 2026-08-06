export interface ActiveHoliday {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

export interface Holiday {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isGlobal: boolean;
  country?: string;
  createdAt?: string;
  updatedAt?: string;
}
