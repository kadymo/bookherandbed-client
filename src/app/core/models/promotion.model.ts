export enum PromotionType {
  CHILDREN_UNDER_5 = 'CHILDREN_UNDER_5',
  LARGE_GROUP = 'LARGE_GROUP',
  HOLIDAY = 'HOLIDAY',
}

export interface Promotion {
  id: string;
  name: string;
  description: string;
  type: PromotionType;
  discountValue: number;
  isActive: boolean;
  startDate: string;
  endDate: string;
  createdAt?: string;
  updatedAt?: string;
}
