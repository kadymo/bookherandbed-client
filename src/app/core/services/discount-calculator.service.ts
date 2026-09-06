import { Injectable } from '@angular/core';
import { Hotel } from '../models/hotel.model';
import { Promotion, PromotionType } from '../models/promotion.model';
import { AppliedPromotionSnapshot } from '../models/reservation.model';

export interface DiscountResult {
  baseCost: number;
  discountAmount: number;
  totalPrice: number;
  appliedPromotion: AppliedPromotionSnapshot | null;
}

export const DEFAULT_PROMOTIONS: Promotion[] = [
  {
    id: 'promo-under-5',
    name: 'Desconto Crianças Pequenas',
    description: '15% de desconto para reservas com crianças menores de 5 anos.',
    type: PromotionType.CHILDREN_UNDER_5,
    discountValue: 15,
    isActive: true,
    startDate: '2020-01-01',
    endDate: '2030-12-31',
  },
  {
    id: 'promo-large-group',
    name: 'Desconto Grupo Grande',
    description: '20% de desconto para grupos a partir de 8 adultos.',
    type: PromotionType.LARGE_GROUP,
    discountValue: 20,
    isActive: true,
    startDate: '2020-01-01',
    endDate: '2030-12-31',
  },
  {
    id: 'promo-holiday',
    name: 'Especial de Feriado',
    description: '10% de desconto aplicado durante feriados.',
    type: PromotionType.HOLIDAY,
    discountValue: 10,
    isActive: true,
    startDate: '2020-01-01',
    endDate: '2030-12-31',
  },
];

@Injectable({
  providedIn: 'root',
})
export class DiscountCalculatorService {
  calculateDiscount(
    baseCost: number,
    adults: number,
    childrenUnder5Count: number,
    checkIn?: string,
    checkOut?: string,
    hotel?: Hotel | null,
  ): DiscountResult {
    if (baseCost <= 0) {
      return { baseCost: 0, discountAmount: 0, totalPrice: 0, appliedPromotion: null };
    }

    const applicablePromotions: { promo: Promotion; discountValue: number }[] = [];

    const availablePromotions =
      hotel?.activePromotions && hotel.activePromotions.length > 0
        ? hotel.activePromotions
        : DEFAULT_PROMOTIONS;

    // 1. Children Under 5 (< 5 anos)
    if (childrenUnder5Count > 0) {
      const promo =
        availablePromotions.find(
          (p) =>
            p.type === PromotionType.CHILDREN_UNDER_5 ||
            (p.type as string) === 'CHILDREN_UNDER_5',
        ) ||
        DEFAULT_PROMOTIONS.find((p) => p.type === PromotionType.CHILDREN_UNDER_5);

      if (promo && promo.isActive !== false) {
        applicablePromotions.push({ promo, discountValue: promo.discountValue });
      }
    }

    // 2. Large Group (>= 8 adultos)
    if (adults >= 8) {
      const promo =
        availablePromotions.find(
          (p) =>
            p.type === PromotionType.LARGE_GROUP ||
            (p.type as string) === 'LARGE_GROUP',
        ) ||
        DEFAULT_PROMOTIONS.find((p) => p.type === PromotionType.LARGE_GROUP);

      if (promo && promo.isActive !== false) {
        applicablePromotions.push({ promo, discountValue: promo.discountValue });
      }
    }

    // 3. Holiday (Check-in / Check-out overlap with activeHolidays)
    const hasHoliday = this.checkHolidayOverlap(checkIn, checkOut, hotel);
    if (hasHoliday) {
      const promo =
        availablePromotions.find(
          (p) =>
            p.type === PromotionType.HOLIDAY || (p.type as string) === 'HOLIDAY',
        ) ||
        DEFAULT_PROMOTIONS.find((p) => p.type === PromotionType.HOLIDAY);

      if (promo && promo.isActive !== false) {
        applicablePromotions.push({ promo, discountValue: promo.discountValue });
      }
    }

    // Select best promotion (highest discount percentage)
    let best: { promo: Promotion; discountValue: number } | null = null;
    if (applicablePromotions.length > 0) {
      best = applicablePromotions.reduce((prev, curr) =>
        curr.discountValue > prev.discountValue ? curr : prev,
      );
    }

    let discountAmount = 0;
    let appliedPromotion: AppliedPromotionSnapshot | null = null;

    if (best) {
      discountAmount = Number(((baseCost * best.discountValue) / 100).toFixed(2));
      appliedPromotion = {
        promotionId: best.promo.id || 'promo-id',
        name: best.promo.name,
        type: best.promo.type,
        discountValue: best.promo.discountValue,
      };
    }

    const totalPrice = Math.max(
      0,
      Number((baseCost - discountAmount).toFixed(2)),
    );

    return {
      baseCost,
      discountAmount,
      totalPrice,
      appliedPromotion,
    };
  }

  private checkHolidayOverlap(
    checkIn?: string,
    checkOut?: string,
    hotel?: Hotel | null,
  ): boolean {
    if (!checkIn || !checkOut) return false;

    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);

    if (isNaN(inDate.getTime()) || isNaN(outDate.getTime())) return false;

    if (hotel?.activeHolidays && hotel.activeHolidays.length > 0) {
      for (const h of hotel.activeHolidays) {
        const hStart = new Date(h.startDate);
        const hEnd = new Date(h.endDate);
        if (!isNaN(hStart.getTime()) && !isNaN(hEnd.getTime())) {
          if (hStart <= outDate && hEnd >= inDate) {
            return true;
          }
        }
      }
    }

    return false;
  }
}
