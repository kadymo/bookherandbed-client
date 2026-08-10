import { Component, Input } from '@angular/core';
import { Promotion, PromotionType } from '../../../../core/models/promotion.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-promotion-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './promotion-badge.component.html',
  styleUrl: './promotion-badge.component.css'
})
export class PromotionBadgeComponent {
  @Input({ required: true }) promotion!: Promotion;

  get badgeClass(): string {
    switch (this.promotion.type) {
      case PromotionType.CHILDREN_UNDER_5: return 'badge-children';
      case PromotionType.LARGE_GROUP: return 'badge-group';
      case PromotionType.HOLIDAY: return 'badge-holiday';
      default: return 'badge-default';
    }
  }

  get badgeIcon(): string {
    switch (this.promotion.type) {
      case PromotionType.CHILDREN_UNDER_5: return '👶';
      case PromotionType.LARGE_GROUP: return '👥';
      case PromotionType.HOLIDAY: return '🎉';
      default: return '🏷️';
    }
  }
}
