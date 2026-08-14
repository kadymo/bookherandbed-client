import { Component, Input } from '@angular/core';
import { Promotion, PromotionType } from '../../../../core/models/promotion.model';
import { CommonModule } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTag, lucideSparkles, lucideUsers, lucideGift } from '@ng-icons/lucide';

@Component({
  selector: 'app-promotion-badge',
  standalone: true,
  imports: [CommonModule, NgIcon],
  providers: [provideIcons({ lucideTag, lucideSparkles, lucideUsers, lucideGift })],
  templateUrl: './promotion-badge.component.html',
  styleUrl: './promotion-badge.component.css'
})
export class PromotionBadgeComponent {
  @Input({ required: true }) promotion!: Promotion;

  get iconName(): string {
    switch (this.promotion.type) {
      case PromotionType.CHILDREN_UNDER_5: return 'lucideSparkles';
      case PromotionType.LARGE_GROUP: return 'lucideUsers';
      case PromotionType.HOLIDAY: return 'lucideGift';
      default: return 'lucideTag';
    }
  }
}
